import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Bot, User, Sparkles, X, ChevronDown, MessageSquare, 
  Globe, Volume2, VolumeX, Copy, Check, Mic, MicOff, 
  Trash2, Maximize2, Minimize2, ExternalLink, RefreshCw, Cpu
} from 'lucide-react';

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
  onShowNotification?: (msg: string, type?: 'info' | 'success' | 'warning') => void;
}

export default function AIChatBot({ currentView = 'store', storeTab = 'catalog', onShowNotification }: AIChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    // Attempt local storage persistence for conversation continuity
    try {
      const saved = localStorage.getItem('lithos_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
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
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sound/Speech states
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Copy indicator states
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Model & High-Fidelity Voice Configs
  const [selectedModel, setSelectedModel] = useState<'gemini-3.5-flash' | 'gemini-3.1-pro-preview' | 'offline'>('gemini-3.5-flash');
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

  const [showAdPopup, setShowAdPopup] = useState(false);
  const [adProgress, setAdProgress] = useState(100);

  // Trigger 3-second AI ad popup with visual progress bar when chat is expanded
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setShowAdPopup(true);
      setAdProgress(100);

      const startTime = Date.now();
      const duration = 3000; // 3 seconds

      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
        setAdProgress(remaining);
        if (elapsed >= duration) {
          clearInterval(interval);
        }
      }, 30);

      const timeout = setTimeout(() => {
        setShowAdPopup(false);
      }, duration);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    } else {
      setShowAdPopup(false);
    }
  }, [isOpen, isMinimized]);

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

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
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
    if (currentView === 'geology') {
      return [
        'How is semiconductor-grade silicon purified?',
        'What is extreme ultraviolet (EUV) lithography?',
        'Why is natural quartz crucial for chip fabrication?',
        'Explain structural crystallography of silicon crystals'
      ];
    }
    if (currentView === 'builder') {
      return [
        'Recommend a high-end AI development workstation configuration',
        'Compare Ryzen 7 7800X3D and i9-14900K for compiling',
        'How do I calculate true power supply (PSU) overhead?',
        'Is DDR5 RAM worth upgrading from high-end DDR4?'
      ];
    }
    if (currentView === 'emi' || currentView === 'finance') {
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
      if (onShowNotification) {
        onShowNotification('Voice recognition is not fully supported in this browser. Please try Google Chrome or Safari.', 'warning');
      } else {
        alert('Voice recognition is not fully supported in this browser. Please try Google Chrome or Safari.');
      }
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const stopActiveSpeech = () => {
    window.speechSynthesis.cancel();
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {}
      audioSourceRef.current = null;
    }
    setSpeakingId(null);
  };

  const playRawPcm = async (base64String: string, msgId: string) => {
    try {
      stopActiveSpeech();
      
      const binaryString = window.atob(base64String);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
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
      // Resume context if suspended (browser security policy)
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
      console.error('Error playing raw PCM speech:', err);
      if (onShowNotification) {
        onShowNotification('Failed to play high-definition audio. Falling back.', 'warning');
      }
    }
  };

  const handleSpeak = async (msgId: string, text: string) => {
    if (speakingId === msgId) {
      stopActiveSpeech();
      return;
    }

    stopActiveSpeech();

    // Clean text of markdown, formatting, code blocks, or links
    const cleanText = text
      .replace(/[\*\`\#\-\•]/g, ' ')
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // remove markdown links, keep text
      .substring(0, 400); // chunk nicely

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
          await playRawPcm(data.audio, msgId);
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
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your conversation history?')) {
      stopActiveSpeech();
      const welcomeMsg: Message = {
        id: 'welcome',
        text: 'History cleared. Ask me any hardware, specifications, or compatibility queries!',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages([welcomeMsg]);
    }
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

  // Advanced inline parser to translate simple Markdown tags directly into JSX
  const parseInlineFormatting = (text: string) => {
    const parts = [];
    let currentText = text;
    let keyIdx = 0;

    while (currentText) {
      const boldIndex = currentText.indexOf('**');
      const codeIndex = currentText.indexOf('`');

      if (boldIndex === -1 && codeIndex === -1) {
        parts.push(<span key={keyIdx++}>{currentText}</span>);
        break;
      }

      // Bold is closest
      if (boldIndex !== -1 && (codeIndex === -1 || boldIndex < codeIndex)) {
        if (boldIndex > 0) {
          parts.push(<span key={keyIdx++}>{currentText.slice(0, boldIndex)}</span>);
        }
        const endBoldIndex = currentText.indexOf('**', boldIndex + 2);
        if (endBoldIndex !== -1) {
          parts.push(
            <strong key={keyIdx++} className="font-bold text-[#ff073a] bg-neutral-900 px-1 py-0.5 rounded border border-neutral-800/30">
              {currentText.slice(boldIndex + 2, endBoldIndex)}
            </strong>
          );
          currentText = currentText.slice(endBoldIndex + 2);
        } else {
          parts.push(<span key={keyIdx++}>{currentText.slice(boldIndex)}</span>);
          break;
        }
      } 
      // Inline Code is closest
      else {
        if (codeIndex > 0) {
          parts.push(<span key={keyIdx++}>{currentText.slice(0, codeIndex)}</span>);
        }
        const endCodeIndex = currentText.indexOf('`', codeIndex + 1);
        if (endCodeIndex !== -1) {
          parts.push(
            <code key={keyIdx++} className="font-mono text-[11px] bg-neutral-950 text-[#ff073a] px-1.5 py-0.5 rounded border border-neutral-800">
              {currentText.slice(codeIndex + 1, endCodeIndex)}
            </code>
          );
          currentText = currentText.slice(endCodeIndex + 1);
        } else {
          parts.push(<span key={keyIdx++}>{currentText.slice(codeIndex)}</span>);
          break;
        }
      }
    }

    return parts;
  };

  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-2 text-xs sm:text-sm leading-relaxed text-neutral-200 overflow-x-hidden break-words whitespace-pre-wrap">
        {lines.map((line, i) => {
          const trimmed = line.trim();

          // Heading 3
          if (trimmed.startsWith('###')) {
            return (
              <h4 key={i} className="text-white font-bold text-xs tracking-wide uppercase font-mono mt-3 mb-1 text-[#ff073a]">
                {trimmed.replace(/^###\s*/, '')}
              </h4>
            );
          }
          // Heading 2
          if (trimmed.startsWith('##')) {
            return (
              <h3 key={i} className="text-white font-extrabold text-sm tracking-tight mt-4 mb-1 border-b border-neutral-800/60 pb-1 text-[#ff073a]">
                {trimmed.replace(/^##\s*/, '')}
              </h3>
            );
          }

          // Bullet points
          if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
            const content = trimmed.replace(/^[\*\-]\s*/, '');
            return (
              <div key={i} className="flex gap-2 items-start pl-2 my-1">
                <span className="text-[#ff073a] font-black mt-1.5 text-[8px]">•</span>
                <span className="flex-1 text-neutral-300">{parseInlineFormatting(content)}</span>
              </div>
            );
          }

          // Empty Space / linebreaks
          if (!trimmed) {
            return <div key={i} className="h-1" />;
          }

          return (
            <p key={i}>
              {parseInlineFormatting(line)}
            </p>
          );
        })}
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
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[90] cursor-pointer"
          />
        )}
      </AnimatePresence>

      {/* Floating Chat Trigger Button - hidden when assistant is open */}
      <AnimatePresence>
        {!isOpen && (
          <div className="fixed bottom-6 right-6 z-[100]">
            <motion.button
              id="btn-chat-trigger"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={() => {
                setIsOpen(true);
                setIsMinimized(false);
              }}
              className="bg-[#ff073a] hover:bg-[#cc002e] text-white p-4 rounded-full shadow-2xl shadow-[#ff073a]/30 flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95 relative group"
              whileHover={{ y: -3 }}
            >
              <LithosLogo className="w-6 h-6 animate-pulse" fill="#ffffff" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-neutral-950"></span>
              </span>

              {/* Quick Tooltip */}
              <span className="absolute right-14 bg-neutral-950 border border-neutral-800 text-neutral-300 px-2.5 py-1 rounded-lg text-[10px] uppercase font-mono tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                Ask Lithos Core
              </span>
            </motion.button>
          </div>
        )}
      </AnimatePresence>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chat-window-panel"
            layout
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 28,
              layout: { duration: 0.35, ease: "easeOut" }
            }}
            className={`fixed bg-neutral-950/95 border border-neutral-800 shadow-[0_0_50px_rgba(255,7,58,0.06)] flex flex-col overflow-hidden z-[100] backdrop-blur-xl transition-all duration-300 ease-in-out ${
              isMinimized
                ? 'bottom-6 right-6 w-72 h-14 rounded-full cursor-pointer hover:border-[#ff073a]/30 border-[#ff073a]/20 shadow-[0_0_30px_rgba(255,7,58,0.12)]'
                : isMaximized 
                ? 'bottom-6 right-6 sm:bottom-24 w-[96vw] sm:w-[600px] h-[78vh] max-h-[750px] rounded-3xl' 
                : 'bottom-6 right-6 sm:bottom-24 w-[92vw] sm:w-[420px] h-[580px] rounded-3xl'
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
                {/* AI Advertisement Popup Overlay with 3s Timer */}
                <AnimatePresence>
                  {showAdPopup && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-neutral-950/98 z-[110] flex flex-col items-center justify-center p-6 text-center select-none backdrop-blur-md"
                    >
                      {/* Ambient Red Glow Filter in Ad */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,7,58,0.18),transparent_65%)] pointer-events-none" />

                      <div className="relative space-y-6 max-w-xs flex flex-col items-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff073a]/10 border border-[#ff073a]/30 text-[#ff073a] text-[10px] font-bold uppercase tracking-wider font-mono">
                          <Sparkles className="w-3 h-3 text-[#ff073a] animate-pulse" />
                          <span>Lithos AI Core v4.0 Pro</span>
                        </div>

                        {/* Centered Graphic */}
                        <div className="relative w-16 h-16 flex items-center justify-center bg-gradient-to-tr from-[#ff073a] to-amber-500 rounded-3xl shadow-[0_0_35px_rgba(255,7,58,0.35)] overflow-hidden">
                          <Cpu className="w-8 h-8 text-white animate-pulse" />
                        </div>

                        {/* Title & Desc */}
                        <div className="space-y-2">
                          <h4 className="text-white text-base font-bold tracking-tight font-sans">
                            Quantum Subterranean Scanning
                          </h4>
                          <p className="text-neutral-400 text-xs leading-relaxed max-w-[240px]">
                            Initializing ultra-high-res silicon crystal mapping & geological deep-time cores.
                          </p>
                        </div>

                        {/* Interactive Stats Grid */}
                        <div className="grid grid-cols-2 gap-2 w-full text-left">
                          <div className="bg-neutral-900/60 border border-neutral-800/80 p-2.5 rounded-xl">
                            <span className="text-[9px] text-neutral-500 font-mono block uppercase">Scan Rate</span>
                            <span className="text-xs text-white font-bold font-mono">1.2T/sec</span>
                          </div>
                          <div className="bg-neutral-900/60 border border-neutral-800/80 p-2.5 rounded-xl">
                            <span className="text-[9px] text-neutral-500 font-mono block uppercase">Accuracy</span>
                            <span className="text-xs text-white font-bold font-mono">99.98%</span>
                          </div>
                        </div>

                        {/* Close button & countdown info */}
                        <div className="flex flex-col items-center gap-1.5 pt-2">
                          <button 
                            onClick={() => setShowAdPopup(false)}
                            className="text-[10px] text-neutral-400 hover:text-white underline cursor-pointer transition-colors"
                          >
                            Skip Activation Ad
                          </button>
                          <span className="text-[9px] text-neutral-600 font-mono tracking-widest uppercase">
                            Auto-closing in {Math.ceil((adProgress / 100) * 3)}s
                          </span>
                        </div>
                      </div>

                      {/* Shrinking progress bar timer line */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-900">
                        <div 
                          className="h-full bg-gradient-to-r from-[#ff073a] to-amber-500 transition-all duration-[30ms] ease-linear"
                          style={{ width: `${adProgress}%` }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Ambient Red Glow Filter */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-gradient-to-b from-[#ff073a]/10 to-transparent rounded-full blur-2xl pointer-events-none" />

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
                  className="text-neutral-500 hover:text-white p-1.5 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer"
                  title="Clear chat history"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="text-neutral-500 hover:text-white p-1.5 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer hidden sm:block"
                  title={isMaximized ? "Toggle Maximize" : "Toggle Maximize"}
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
                  <option value="gemini-3.5-flash">Gemini 3.5 Flash (Default)</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Heavy Logic)</option>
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
