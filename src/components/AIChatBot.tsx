import { useState, useRef, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Bot, User, Sparkles, X, ChevronDown, MessageSquare, 
  Globe, Volume2, VolumeX, Copy, Check, Mic, MicOff, 
  Trash2, Maximize2, Minimize2, ExternalLink, RefreshCw, Cpu
} from 'lucide-react';
import { GlassButton } from './liquid-glass';

function LithosLogo({ className = "w-5 h-5", fill = "#ff073a" }: { className?: string, fill?: string }) {
  return (
    <svg className={className} viewBox="0 0 256 256" fill={fill}>
      <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
    </svg>
  );
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  sources?: { title: string; uri: string }[];
}

interface AIChatBotProps {
  currentView?: string;
  storeTab?: string;
  hidden?: boolean;
  onShowNotification?: (msg: string, type?: 'info' | 'success' | 'warning') => void;
}

export default function AIChatBot({ currentView = 'store', storeTab = 'catalog', hidden = false, onShowNotification }: AIChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('lithos_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((m: any) => m && typeof m.text === 'string' && (m.sender === 'user' || m.sender === 'bot'))
            .map((m: any) => ({
              ...m,
              timestamp: m.timestamp && !isNaN(new Date(m.timestamp).getTime()) ? new Date(m.timestamp) : new Date()
            }));
        }
      }
    } catch (e) {
      console.warn('Failed to restore chat history', e);
    }
    return [
      {
        id: 'welcome',
        text: 'Greetings! I am **Lithos Core Intelligence** (Lithoz AI), your high-performance custom hardware guide and AI search-enabled companion. I have complete knowledge about all computer accessories, processors, graphics cards, RAM, compatibility, and software. If I do not have a preloaded answer, I will search Google live to paste and synthesize the perfect answer for you directly. How can I help you today?',
        sender: 'bot',
        timestamp: new Date(),
      },
    ];
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sound/Speech states
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Copy indicator states
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Model & High-Fidelity Voice Configs
  const [selectedModel, setSelectedModel] = useState<'gemini-helium' | 'gemini-3.5-flash-lite' | 'offline'>('gemini-helium');
  const [voiceMode, setVoiceMode] = useState<'default' | 'hd'>('default');
  const [hdVoiceChar, setHdVoiceChar] = useState<'Kore' | 'Zephyr' | 'Fenrir' | 'Puck' | 'Charon'>('Kore');
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);

  // Speech Recognition (Web Speech API)
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Persistent storage synchronizer
  useEffect(() => {
    try {
      localStorage.setItem('lithos_chat_history', JSON.stringify(messages));
    } catch (e) {
      console.warn('Failed to store chat history', e);
    }
  }, [messages]);

  // Auto-reset inline clear confirmation after 4s
  useEffect(() => {
    if (!confirmClear) return;
    const t = setTimeout(() => setConfirmClear(false), 4000);
    return () => clearTimeout(t);
  }, [confirmClear]);

  // Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputValue((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition error', e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Cleanup speech, audio elements, and recognition on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      if (audioSourceRef.current) {
        try { audioSourceRef.current.stop(); } catch {}
        audioSourceRef.current = null;
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, []);

  // Scroll to bottom on updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, isLoading]);

  // Handle external event to open chat with optional immediate query
  const sendMsgRef = useRef<(text: string) => Promise<void>>(null);
  useEffect(() => {
    sendMsgRef.current = handleSendMessage;
  });

  useEffect(() => {
    const handleOpenChat = (e: Event) => {
      setIsOpen(true);
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.message) {
        if (customEvent.detail.immediate) {
          sendMsgRef.current?.(customEvent.detail.message);
        } else {
          setInputValue(customEvent.detail.message);
        }
      }
    };
    window.addEventListener('open-lithos-chat', handleOpenChat);
    return () => window.removeEventListener('open-lithos-chat', handleOpenChat);
  }, []);

  // Contextual presets
  const getContextualPresets = () => {
    const activeContext = currentView === 'store' ? storeTab : currentView;
    if (activeContext === 'geology') {
      return [
        'How is semiconductor-grade silicon purified?',
        'What is extreme ultraviolet (EUV) lithography?',
        'Why is natural quartz crucial for chip fabrication?',
        'Explain structural crystallography of silicon crystals'
      ];
    }
    if (activeContext === 'builder') {
      return [
        'Recommend a high-end AI development workstation configuration',
        'Compare Ryzen 7 7800X3D and i9-14900K for compiling',
        'How do I calculate true power supply (PSU) overhead?',
        'Is DDR5 RAM worth upgrading from high-end DDR4?'
      ];
    }
    if (activeContext === 'emi' || activeContext === 'finance' || activeContext === 'extras') {
      return [
        'What are the payment tenures available?',
        'Are there any zero-downpayment options?',
        'How is the compound interest calculated on financing?',
        'Which credit/debit cards are supported?'
      ];
    }
    // Default catalog view
    return [
      'Compare NVIDIA RTX 4070 Super and AMD RX 7800 XT',
      'What is the best processor under ₹30,000 for programming?',
      'Are ASUS ROG Strix parts compatible with Lian Li cases?',
      'How do I select the best cooler for thermal throttle protection?'
    ];
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      onShowNotification?.('Voice recognition is not supported in this browser. Please try Chrome or Safari.', 'warning');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn('Could not start speech recognition', e);
      }
    }
  };

  const stopActiveSpeech = () => {
    window.speechSynthesis?.cancel();
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch {}
      audioSourceRef.current = null;
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setSpeakingId(null);
  };

  const playAudioResponse = async (base64String: string, mimeType: string | undefined, msgId: string) => {
    try {
      stopActiveSpeech();

      const binaryString = window.atob(base64String);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const normalizedMime = (mimeType || 'audio/wav').toLowerCase();

      // Play WAV/MP3/OGG directly via HTMLAudioElement
      if (!normalizedMime.includes('l16') && !normalizedMime.includes('pcm')) {
        const blob = new Blob([bytes], { type: normalizedMime });
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioElementRef.current = audio;
        audio.onended = () => {
          setSpeakingId((prev) => (prev === msgId ? null : prev));
          if (audioUrlRef.current === url) {
            URL.revokeObjectURL(url);
            audioUrlRef.current = null;
          }
        };
        audio.onerror = () => {
          setSpeakingId((prev) => (prev === msgId ? null : prev));
        };
        setSpeakingId(msgId);
        await audio.play();
        return;
      }

      // Fallback for headerless PCM16 at 24kHz
      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
      }

      const audioCtx = audioContextRef.current;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const buffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      buffer.getChannelData(0).set(float32Array);

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.onended = () => {
        setSpeakingId((prev) => (prev === msgId ? null : prev));
      };

      audioSourceRef.current = source;
      setSpeakingId(msgId);
      source.start(0);
    } catch (err) {
      console.error('Error playing HD speech:', err);
      onShowNotification?.('Failed to play high-definition audio. Falling back to browser voice.', 'warning');
      throw err;
    }
  };

  const handleSpeak = async (msgId: string, text: string) => {
    if (speakingId === msgId) {
      stopActiveSpeech();
      return;
    }

    stopActiveSpeech();

    const cleanText = text
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\*\`\#\-\•\|]/g, ' ')
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 400);

    if (voiceMode === 'hd') {
      setIsGeneratingSpeech(true);
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText, voice: hdVoiceChar }),
        });
        if (!res.ok) throw new Error('TTS server returned error');
        const data = await res.json();
        if (data.audio) {
          await playAudioResponse(data.audio, data.mimeType, msgId);
        } else {
          throw new Error('No audio in response');
        }
      } catch (err) {
        console.warn('Lithos HD Speech fallback to standard synthesis:', err);
        runStandardSynthesis(msgId, cleanText);
      } finally {
        setIsGeneratingSpeech(false);
      }
    } else {
      runStandardSynthesis(msgId, cleanText);
    }
  };

  const runStandardSynthesis = (msgId: string, text: string) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    setSpeakingId(msgId);

    utterance.onend = () => {
      setSpeakingId((prev) => (prev === msgId ? null : prev));
    };
    utterance.onerror = () => {
      setSpeakingId((prev) => (prev === msgId ? null : prev));
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleCopyText = (msgId: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    stopActiveSpeech();
    const welcomeMsg: Message = {
      id: 'welcome',
      text: 'History cleared. Ask me any hardware, specifications, or compatibility queries!',
      sender: 'bot',
      timestamp: new Date()
    };
    setMessages([welcomeMsg]);
    onShowNotification?.('Conversation history cleared.', 'info');
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    stopActiveSpeech();

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      text: textToSend,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const botMsgId = `msg-stream-${Date.now() + 1}`;
    const initialBotMessage: Message = {
      id: botMsgId,
      text: '',
      sender: 'bot',
      timestamp: new Date(),
      sources: []
    };

    setMessages((prev) => [...prev, initialBotMessage]);

    try {
      const historyPayload = messages.slice(-10).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: textToSend, 
          history: historyPayload,
          model: selectedModel,
          stream: true
        }),
      });

      if (!res.ok) throw new Error('API server returned error');
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      if (!reader) throw new Error('ReadableStream not supported');

      let buffer = '';
      let accumulatedText = '';
      let sourcesList: { title: string; uri: string }[] = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const dataStr = trimmed.slice(6);
          if (dataStr === '[DONE]') continue;

          try {
            const data = JSON.parse(dataStr);
            if (data.type === 'content') {
              accumulatedText += data.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === botMsgId ? { ...m, text: accumulatedText } : m
                )
              );
            } else if (data.type === 'sources') {
              sourcesList = [...sourcesList, ...data.sources];
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === botMsgId ? { ...m, sources: sourcesList } : m
                )
              );
            }
          } catch (e) {
            console.warn('Error parsing stream chunk', e);
          }
        }
      }
    } catch (err) {
      console.warn('Chat error (offline fallback activated):', err);
      // Replace with beautiful offline response
      const offlineReply = '### Lithos Offline Core Activated\n\nMy real-time cloud synchronizer is currently undergoing heavy server load or is rate-limited. I have initialized my local high-speed database to assist you immediately!\n\nFeel free to ask me about any computer hardware, specifications, or pricing (e.g. "Epson L3210 printer", "HP LaserJet Pro", "RTX 4090 GPU", "Ryzen 7 7800X3D", or "Glorious mechanical keyboard") and I will pull up the exact details instantly!';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId ? { ...m, text: offlineReply } : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Advanced inline parser to translate Markdown tags directly into JSX safely
  const parseInlineFormatting = (rawText: string) => {
    const parts: ReactNode[] = [];
    let currentText = rawText.replace(/<\/?del>/gi, '~~').replace(/<\/?[^>]+>/g, '');
    let keyIdx = 0;

    const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|~~[^~]+~~)/;

    while (currentText) {
      const match = tokenRegex.exec(currentText);
      if (!match) {
        parts.push(<span key={keyIdx++}>{currentText}</span>);
        break;
      }

      if (match.index > 0) {
        parts.push(<span key={keyIdx++}>{currentText.slice(0, match.index)}</span>);
      }

      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        parts.push(
          <strong key={keyIdx++} className="font-bold text-[#ff073a] bg-neutral-900 px-1 py-0.5 rounded border border-neutral-800/30">
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        parts.push(
          <code key={keyIdx++} className="font-mono text-[11px] bg-neutral-950 text-[#ff073a] px-1.5 py-0.5 rounded border border-neutral-800">
            {token.slice(1, -1)}
          </code>
        );
      } else if (token.startsWith('~~') && token.endsWith('~~')) {
        parts.push(
          <span key={keyIdx++} className="line-through text-neutral-500">
            {token.slice(2, -2)}
          </span>
        );
      } else if (token.startsWith('[')) {
        const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
        if (linkMatch) {
          parts.push(
            <a
              key={keyIdx++}
              href={linkMatch[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ff073a] underline hover:text-white transition-colors"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          parts.push(<span key={keyIdx++}>{token}</span>);
        }
      }

      currentText = currentText.slice(match.index + token.length);
    }

    return parts;
  };

  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    const elements: ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // Fenced code blocks
      if (trimmed.startsWith('```')) {
        const codeLines: string[] = [];
        const lang = trimmed.slice(3).trim();
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        elements.push(
          <pre
            key={`code-${i}`}
            className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 overflow-x-auto text-[11px] font-mono text-neutral-200 my-2"
          >
            {lang && <span className="block text-[9px] uppercase text-neutral-500 mb-1">{lang}</span>}
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        continue;
      }

      // Markdown tables
      if (trimmed.startsWith('|') && trimmed.endsWith('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
        const headers = trimmed.slice(1, -1).split('|').map((c) => c.trim());
        const rows: string[][] = [];
        i += 2;
        while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
          rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim()));
          i++;
        }
        elements.push(
          <div key={`tbl-${i}`} className="overflow-x-auto my-2 rounded-lg border border-neutral-800">
            <table className="w-full text-[11px] border-collapse">
              <thead className="bg-neutral-950 text-[#ff073a] font-mono">
                <tr>
                  {headers.map((h, hi) => (
                    <th key={hi} className="text-left px-2.5 py-1.5 border-b border-neutral-800 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri} className="border-b border-neutral-800/50 last:border-0">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-2.5 py-1.5 text-neutral-300">
                        {parseInlineFormatting(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Headings (####, ###, ##, #)
      if (/^#{1,6}\s/.test(trimmed)) {
        const level = trimmed.match(/^#+/)?.[0].length || 3;
        const headingText = trimmed.replace(/^#{1,6}\s*/, '');
        if (level <= 2) {
          elements.push(
            <h3 key={`h-${i}`} className="font-extrabold text-sm tracking-tight mt-4 mb-1 border-b border-neutral-800/60 pb-1 text-[#ff073a]">
              {parseInlineFormatting(headingText)}
            </h3>
          );
        } else {
          elements.push(
            <h4 key={`h-${i}`} className="font-bold text-xs tracking-wide uppercase font-mono mt-3 mb-1 text-[#ff073a]">
              {parseInlineFormatting(headingText)}
            </h4>
          );
        }
        i++;
        continue;
      }

      // Blockquotes
      if (trimmed.startsWith('>')) {
        elements.push(
          <blockquote key={`bq-${i}`} className="border-l-2 border-[#ff073a] pl-3 py-0.5 my-1 text-neutral-300 italic">
            {parseInlineFormatting(trimmed.replace(/^>\s*/, ''))}
          </blockquote>
        );
        i++;
        continue;
      }

      // Bullet points
      if (/^[\*\-]\s+/.test(trimmed)) {
        const content = trimmed.replace(/^[\*\-]\s+/, '');
        elements.push(
          <div key={`li-${i}`} className="flex gap-2 items-start pl-2 my-1">
            <span className="text-[#ff073a] font-black mt-1.5 text-[8px]">•</span>
            <span className="flex-1 text-neutral-300">{parseInlineFormatting(content)}</span>
          </div>
        );
        i++;
        continue;
      }

      // Empty line
      if (!trimmed) {
        elements.push(<div key={`sp-${i}`} className="h-1" />);
        i++;
        continue;
      }

      elements.push(
        <p key={`p-${i}`}>
          {parseInlineFormatting(line)}
        </p>
      );
      i++;
    }

    return (
      <div className="space-y-2 text-xs sm:text-sm leading-relaxed text-neutral-200 overflow-x-hidden break-words whitespace-pre-wrap">
        {elements}
      </div>
    );
  };

  return (
    <>
      {/* Soft Backdrop Blur Overlay (Only when assistant is expanded) */}
      <AnimatePresence>
        {isOpen && !isMinimized && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMinimized(true)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-[65] cursor-pointer"
          />
        )}
      </AnimatePresence>

      {/* Floating Chat Trigger Button - yields when drawers/modals are open */}
      <AnimatePresence>
        {!isOpen && !hidden && (
          <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 group">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -2 }}
              className="relative flex items-center justify-center"
            >
              <GlassButton
                id="btn-chat-trigger"
                material="tinted"
                size="xl"
                aria-label="Ask Lithos Core"
                onClick={() => {
                  setIsOpen(true);
                  setIsMinimized(false);
                }}
                className="bg-[#ff073a] text-white w-13 h-13 sm:w-14 sm:h-14 !p-0 rounded-full shadow-2xl"
              >
                <LithosLogo className="w-6 h-6" fill="#ffffff" />
              </GlassButton>

              <span className="hidden sm:block absolute right-16 bg-[#0d0d12]/95 border border-white/[0.1] text-neutral-100 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
                Ask Lithos
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Chat Window Panel (z-70) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chat-window-panel"
            layout
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{
              duration: 0.24,
              ease: [0.16, 1, 0.3, 1],
              layout: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
            }}
            className={`fixed bg-[#0c0c11]/95 border border-white/[0.1] backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden z-70 ${
              isMinimized
                ? 'bottom-5 right-5 w-72 h-14 rounded-full cursor-pointer hover:border-[#ff073a]/40'
                : isMaximized
                ? 'bottom-5 right-5 w-[calc(100vw-2.5rem)] sm:w-[600px] h-[78vh] max-h-[720px] rounded-3xl'
                : 'bottom-5 right-5 w-[calc(100vw-2.5rem)] sm:w-[410px] h-[min(560px,calc(100dvh-100px))] rounded-3xl'
            }`}
            onClick={() => {
              if (isMinimized) setIsMinimized(false);
            }}
          >
            {isMinimized ? (
              /* Minimized Sticky Floating Badge Layout */
              <div className="w-full h-full flex items-center justify-between px-4 select-none">
                <div className="flex items-center gap-2.5">
                  <div className="bg-[#ff073a]/10 p-1.5 rounded-xl border border-[#ff073a]/30 relative">
                    <LithosLogo className="w-3.5 h-3.5 animate-pulse" fill="#ff073a" />
                    <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-emerald-500 rounded-full border border-neutral-950" />
                  </div>
                  <div>
                    <span className="text-white text-xs font-bold tracking-wide">Lithos Assistant</span>
                    <span className="ml-1.5 inline-block w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setIsMinimized(false)}
                    className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer"
                    title="Expand Assistant"
                  >
                    <ChevronDown className="w-4 h-4 rotate-180" />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-neutral-400 hover:text-[#ff073a] p-1 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer"
                    title="Close Assistant"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              /* Expanded Full Chat Layout */
              <>

                {/* Clean obsidian header backdrop */}

            {/* Header */}
            <div className="bg-neutral-950/80 p-4 border-b border-neutral-900 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="bg-[#ff073a]/10 p-2 rounded-2xl border border-[#ff073a]/30 relative">
                  <LithosLogo className="w-5 h-5" fill="#ff073a" />
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full border border-neutral-950 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-white text-xs sm:text-sm font-bold tracking-wide font-sans">Lithos Intelligence</h3>
                    <span className="bg-[#ff073a]/15 text-[#ff073a] text-[9px] px-1.5 py-0.5 rounded border border-[#ff073a]/25 font-bold font-mono">
                      v4.0
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-neutral-400 font-medium font-mono uppercase tracking-wider">
                      Grounding Enabled
                    </span>
                  </div>
                </div>
              </div>

              {/* Utility actions inside Header */}
              <div className="flex items-center gap-1">
                <button
                  onClick={handleClearHistory}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                    confirmClear
                      ? 'bg-[#ff073a]/20 text-[#ff073a] px-2 text-[9px] font-mono font-bold uppercase'
                      : 'text-neutral-500 hover:text-white hover:bg-neutral-900'
                  }`}
                  title={confirmClear ? 'Click again to clear chat history' : 'Clear chat history'}
                >
                  <Trash2 className="w-4 h-4" />
                  {confirmClear && <span>Confirm</span>}
                </button>
                <button
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="text-neutral-500 hover:text-white p-1.5 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer hidden sm:block"
                  title={isMaximized ? "Restore Window Size" : "Maximize Window"}
                >
                  {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsMinimized(true)}
                  className="text-neutral-500 hover:text-white p-1.5 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer"
                  title="Minimize assistant"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-neutral-500 hover:text-[#ff073a] p-1.5 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer"
                  title="Close assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Model & HD Synthesizer Configuration bar */}
            <div className="bg-neutral-900/40 px-4 py-2 border-b border-neutral-900/80 flex flex-wrap items-center justify-between gap-2.5 relative z-10 text-[10px] font-mono">
              {/* Model selection */}
              <div className="flex items-center gap-1.5">
                <span className="text-neutral-500 uppercase font-bold text-[8px] tracking-wider">AI Model:</span>
                <select 
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value as any)}
                  className="bg-neutral-950 text-neutral-300 border border-neutral-800 rounded px-1.5 py-0.5 outline-none focus:border-[#ff073a] transition-all cursor-pointer font-bold text-[9px]"
                >
                  <option value="gemini-helium">Gemini Helium (Default)</option>
                  <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Fast)</option>
                  <option value="offline">Local Offline Engine</option>
                </select>
              </div>

              {/* Speech Voice controls */}
              <div className="flex items-center gap-1.5">
                <span className="text-neutral-500 uppercase font-bold text-[8px] tracking-wider">Voice:</span>
                <button
                  onClick={() => setVoiceMode((v) => v === 'default' ? 'hd' : 'default')}
                  className={`px-1.5 py-0.5 rounded border font-bold text-[9px] transition-all ${
                    voiceMode === 'hd' 
                      ? 'bg-[#ff073a]/10 border-[#ff073a] text-[#ff073a] shadow-[0_0_8px_rgba(255,7,58,0.15)]'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                  }`}
                  title="Toggle Hyper-Realistic High Definition Voice"
                >
                  {voiceMode === 'hd' ? '🌟 HD VOICE' : 'STANDARD'}
                </button>

                {voiceMode === 'hd' && (
                  <select
                    value={hdVoiceChar}
                    onChange={(e) => setHdVoiceChar(e.target.value as any)}
                    className="bg-neutral-950 text-neutral-300 border border-neutral-800 rounded px-1 py-0.5 outline-none focus:border-[#ff073a] transition-all cursor-pointer font-bold text-[9px]"
                    title="Select High Definition Speaker Voice Profile"
                  >
                    <option value="Kore">Kore (Male Tech)</option>
                    <option value="Zephyr">Zephyr (Female Warm)</option>
                    <option value="Fenrir">Fenrir (Deep Bass)</option>
                    <option value="Puck">Puck (Fast Playful)</option>
                    <option value="Charon">Charon (Calm Wisdom)</option>
                  </select>
                )}
                {isGeneratingSpeech && (
                  <span className="text-[8px] text-amber-500 animate-pulse font-bold font-mono">
                    SYNTHESIZING...
                  </span>
                )}
              </div>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-950/20 custom-scrollbar relative z-10 scroll-smooth">
              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const isBot = msg.sender === 'bot';
                  const isSpeaking = speakingId === msg.id;

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 15, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex gap-3 max-w-[90%] ${
                        msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
                      }`}
                    >
                      {/* Message Avatar */}
                      <div
                        className={`p-2 rounded-xl flex items-center justify-center self-start border ${
                          msg.sender === 'user'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-400'
                            : 'bg-[#ff073a]/10 border-[#ff073a]/20 text-[#ff073a]'
                        }`}
                      >
                        {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <LithosLogo className="w-3.5 h-3.5" fill="#ff073a" />}
                      </div>

                      {/* Message Card Block */}
                      <div className="flex flex-col gap-1.5 max-w-[85%] group overflow-x-hidden">
                        <div
                          className={`rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-md transition-all overflow-x-hidden ${
                            msg.sender === 'user'
                              ? 'bg-[#ff073a] text-white rounded-tr-none'
                              : 'bg-neutral-900/80 border border-neutral-800/80 text-neutral-200 rounded-tl-none hover:border-[#ff073a]/20'
                          }`}
                        >
                          {/* Render content with HTML parser */}
                          {renderMessageContent(msg.text)}

                          {/* Search Grounding Sources citation block */}
                          {isBot && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-neutral-800/80">
                              <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-mono font-bold uppercase mb-1.5">
                                <Globe className="w-3 h-3 text-[#ff073a] animate-spin-slow" />
                                <span>Verified Search Sources:</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {msg.sources.map((src, sIdx) => (
                                  <a
                                    key={sIdx}
                                    href={src.uri}
                                    target="_blank"
                                    referrerPolicy="no-referrer"
                                    className="inline-flex items-center gap-1 text-[10px] bg-neutral-950/80 hover:bg-[#ff073a]/10 border border-neutral-800 hover:border-[#ff073a]/30 text-neutral-300 hover:text-white px-2 py-1 rounded-md transition-all font-mono"
                                  >
                                    <span className="truncate max-w-[120px]">{src.title || 'Source'}</span>
                                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Micro actions under card (TTS, Copy, Timestamp) */}
                        <div
                          className={`flex items-center gap-2 text-[9px] text-neutral-500 font-mono opacity-0 group-hover:opacity-100 transition-opacity ${
                            msg.sender === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <span>
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isBot && (
                            <>
                              <span className="text-neutral-700">•</span>
                              <button
                                onClick={() => handleSpeak(msg.id, msg.text)}
                                className="hover:text-white flex items-center gap-0.5 cursor-pointer"
                                title={isSpeaking ? "Mute Speech" : "Speak Aloud"}
                              >
                                {isSpeaking ? (
                                  <>
                                    <VolumeX className="w-3 h-3 text-[#ff073a]" />
                                    <span className="text-[#ff073a]">Mute</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3 h-3 text-neutral-400" />
                                    <span>Speak</span>
                                  </>
                                )}
                              </button>
                              <span className="text-neutral-700">•</span>
                              <button
                                onClick={() => handleCopyText(msg.id, msg.text)}
                                className="hover:text-white flex items-center gap-0.5 cursor-pointer"
                                title="Copy response"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-500" />
                                    <span className="text-emerald-500">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 text-neutral-400" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Bot typing loading block */}
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 max-w-[85%]"
                >
                  <div className="p-2 rounded-xl bg-[#ff073a]/10 border border-[#ff073a]/20 text-[#ff073a] self-start">
                    <LithosLogo className="w-3.5 h-3.5 animate-spin" fill="#ff073a" />
                  </div>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl rounded-tl-none px-4 py-3 flex flex-col gap-1.5 shadow-md">
                    <span className="text-[10px] text-neutral-500 font-mono uppercase tracking-widest animate-pulse flex items-center gap-1.5">
                      <Globe className="w-3 h-3 animate-spin text-[#ff073a]" />
                      Searching Google & synthesizing hardware advice...
                    </span>
                    <div className="flex gap-1.5 items-center pl-1.5">
                      <span className="w-1.5 h-1.5 bg-[#ff073a] rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                      <span className="w-1.5 h-1.5 bg-[#ff073a] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <span className="w-1.5 h-1.5 bg-[#ff073a] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Preset prompts (adaptable & fully visible grid) */}
            <div className="px-4 py-3 bg-neutral-950 border-t border-neutral-900 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#ff073a]" />
                  Suggested based on "{currentView === 'store' ? storeTab : currentView}" context:
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 pb-1">
                {getContextualPresets().map((preset) => (
                  <motion.button
                    key={preset}
                    whileHover={{ scale: 1.01, backgroundColor: "rgba(255, 7, 58, 0.04)", borderColor: "rgba(255, 7, 58, 0.35)" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSendMessage(preset)}
                    className="text-[11px] bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white px-2.5 py-2 rounded-xl transition-all text-left cursor-pointer font-sans leading-snug line-clamp-2 min-h-[46px] flex items-center shadow-xs"
                    title={preset}
                  >
                    {preset}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Footer Input */}
            <div className="p-3 bg-neutral-950 border-t border-neutral-900 flex items-center gap-2 relative z-10">
              {/* Mic / Voice Speech to Text simulation */}
              <button
                onClick={toggleListening}
                className={`p-2.5 rounded-xl border flex items-center justify-center cursor-pointer transition-all ${
                  isListening
                    ? 'bg-red-500/10 border-red-500 text-red-500 animate-pulse'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                }`}
                title={isListening ? "Listening... click to stop" : "Use Voice Input"}
                disabled={isLoading}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                placeholder={isListening ? "Listening closely... speak now" : "Ask Lithos Core..."}
                className="flex-1 bg-neutral-900 text-white border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#ff073a] transition-all placeholder-neutral-500 disabled:opacity-50"
                disabled={isLoading}
              />

              <button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isLoading}
                className="bg-[#ff073a] hover:bg-[#cc002e] disabled:opacity-40 disabled:hover:bg-[#ff073a] text-white p-2.5 rounded-xl flex items-center justify-center cursor-pointer transition-all shadow-md shadow-[#ff073a]/10 hover:shadow-[#ff073a]/25"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
