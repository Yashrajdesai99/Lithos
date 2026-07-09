import { useState } from 'react';
import { motion } from 'motion/react';
import { Layout, Heart, Package, ShieldCheck, Ticket, Bell, FileText, ChevronRight, Sparkles, Trash2, Layers, MessageSquare, Send, Bot, RefreshCw } from 'lucide-react';
import { Product, SavedBuild } from '../types';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import BorderGlow from './BorderGlow';

interface UserDashboardProps {
  wishlist: Product[];
  savedBuilds: SavedBuild[];
  onRemoveFromWishlist: (p: Product) => void;
  onLoadBuild: (build: Record<string, Product>) => void;
  onRemoveBuild: (id: string) => void;
}

export default function UserDashboard({
  wishlist,
  savedBuilds,
  onRemoveFromWishlist,
  onLoadBuild,
  onRemoveBuild
}: UserDashboardProps) {
  // Mock ordered history list
  const mockOrders = [
    { id: 'ORD-2026-9932', date: '2026-06-15', total: 11500, status: 'Delivered', item: 'Corsair DDR5 RAM 32GB' },
    { id: 'ORD-2026-4412', date: '2026-06-20', total: 49999, status: 'In Transit', item: 'Intel Core i9-14900K Processor' }
  ];

  const mockAlerts = [
    { id: '1', title: 'Price drop on ASUS OLED monitor!', date: 'Today' },
    { id: '2', title: 'Intel i9-14900K is back in stock!', date: 'Yesterday' }
  ];

  // Inline Dashboard Chatbot States
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');

  const handleDashboardAsk = async (queryText: string) => {
    if (!queryText.trim() || isChatLoading) return;
    setIsChatLoading(true);
    setChatResponse('');
    setActiveQuery(queryText);
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: queryText }),
      });
      if (!res.ok) throw new Error('API server error');
      const data = await res.json();
      setChatResponse(data.reply || 'No response returned.');
    } catch (err) {
      console.warn('Dashboard Chat error:', err);
      setChatResponse('### Lithos Local Core Fallback\n\nI could not connect to our cloud synchronizer. Please ask any hardware specification or check your active account profile configurations.');
    } finally {
      setIsChatLoading(false);
    }
  };

  const triggerFullChat = () => {
    const event = new CustomEvent('open-lithos-chat', {
      detail: { message: activeQuery || chatInput || 'Hello', immediate: true }
    });
    window.dispatchEvent(event);
  };

  const parseDashboardInlineFormatting = (text: string) => {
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

      if (boldIndex !== -1 && (codeIndex === -1 || boldIndex < codeIndex)) {
        if (boldIndex > 0) {
          parts.push(<span key={keyIdx++}>{currentText.slice(0, boldIndex)}</span>);
        }
        const endBoldIndex = currentText.indexOf('**', boldIndex + 2);
        if (endBoldIndex !== -1) {
          parts.push(
            <strong key={keyIdx++} className="font-bold text-[#ff073a]">
              {currentText.slice(boldIndex + 2, endBoldIndex)}
            </strong>
          );
          currentText = currentText.slice(endBoldIndex + 2);
        } else {
          parts.push(<span key={keyIdx++}>{currentText.slice(boldIndex)}</span>);
          break;
        }
      } else {
        if (codeIndex > 0) {
          parts.push(<span key={keyIdx++}>{currentText.slice(0, codeIndex)}</span>);
        }
        const endCodeIndex = currentText.indexOf('`', codeIndex + 1);
        if (endCodeIndex !== -1) {
          parts.push(
            <code key={keyIdx++} className="font-mono text-[11px] bg-neutral-950 text-[#ff073a] px-1 rounded">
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

  const renderDashboardChatContent = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('###')) {
        return (
          <h4 key={idx} className="text-[#ff073a] font-bold text-xs uppercase tracking-wider font-mono mt-3 mb-1">
            {trimmed.replace(/^###\s*/, '')}
          </h4>
        );
      }
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        return (
          <div key={idx} className="flex gap-2 items-start pl-2 my-1">
            <span className="text-[#ff073a] font-black mt-1 text-[8px]">•</span>
            <span className="text-neutral-300 text-xs flex-1">{parseDashboardInlineFormatting(trimmed.replace(/^[\*\-]\s*/, ''))}</span>
          </div>
        );
      }
      if (!trimmed) {
        return <div key={idx} className="h-1" />;
      }
      return (
        <p key={idx} className="text-neutral-300 text-xs leading-relaxed my-1">
          {parseDashboardInlineFormatting(line)}
        </p>
      );
    });
  };

  const suggestedQueries = [
    'EMI Finance details',
    'Silicon purification',
    'Compare RTX 4070 vs RX 7800',
    'About Lithoz AI'
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* User Welcome Block with BorderGlow */}
      <BorderGlow
        edgeSensitivity={40}
        glowColor="140 100 60"
        backgroundColor="#0f0f12"
        borderRadius={24}
        glowRadius={55}
        glowIntensity={1.2}
        coneSpread={20}
        animated={true}
        colors={['#10b981', '#3b82f6', '#8b5cf6']}
        className="w-full relative overflow-hidden"
      >
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full relative">
          <div className="absolute top-0 right-0 p-8 text-neutral-800 opacity-20 pointer-events-none">
            <Layers className="w-48 h-48" />
          </div>
          <div className="space-y-1.5 z-10">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-[#ff073a]/10 border border-[#ff073a]/30 text-[#ff073a] font-bold px-2.5 py-0.5 rounded-full font-mono uppercase">
                Pro Account
              </span>
              <span className="text-xs bg-emerald-500/10 text-emerald-500 font-bold px-2.5 py-0.5 rounded-full font-mono uppercase">
                Active Sync
              </span>
            </div>
            <h2 className="text-white text-xl sm:text-2xl font-bold font-playfair italic">Welcome back, Yashraj Desai</h2>
            <p className="text-neutral-400 text-xs sm:text-sm">Logged in via Secure Firebase Identity Proxy (yashrajdesai044@gmail.com)</p>
          </div>
          <div className="bg-neutral-900 px-4 py-2.5 rounded-2xl border border-neutral-800 flex items-center gap-3 z-10">
            <div className="text-right">
              <span className="text-[9px] text-neutral-500 font-mono block">LITHOS REWARDS BALANCE</span>
              <span className="text-white font-mono font-bold text-sm">4,200 pts</span>
            </div>
          </div>
        </div>
      </BorderGlow>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Builds (AI PC Builders) */}
        <div className="lg:col-span-8 bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Sparkles className="w-5 h-5 text-[#ff073a]" />
            <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">
              Saved AI Custom Rigs ({savedBuilds.length})
            </h3>
          </div>

          {savedBuilds.length > 0 ? (
            <div className="space-y-4">
              {savedBuilds.map((build) => (
                <div
                  key={build.id}
                  className="bg-neutral-950 border border-neutral-900 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-neutral-800 transition-colors"
                >
                  <div>
                    <h4 className="text-white text-sm font-bold font-playfair italic">{build.name}</h4>
                    <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                      Budget: ₹{build.budget.toLocaleString('en-IN')} • Purpose: {build.purpose}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {Object.values(build.components).map((c) => (
                        <span key={c.id} className="text-[9px] bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded text-neutral-400">
                          {c.brand} {c.category}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => onLoadBuild(build.components)}
                      className="flex-1 sm:flex-none bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-800 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer transition-all"
                    >
                      Load Rig
                    </button>
                    <button
                      onClick={() => onRemoveBuild(build.id)}
                      className="text-neutral-500 hover:text-red-400 p-2 border border-neutral-900 hover:border-neutral-800 rounded-xl transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-40 border border-dashed border-neutral-800/80 rounded-2xl flex flex-col items-center justify-center text-center p-4">
              <span className="text-neutral-600 text-xs mb-1">No custom configurations saved yet.</span>
              <p className="text-[10px] text-neutral-500 max-w-xs">Use our AI Custom Build Engine to formulate an optimal, compatible setup.</p>
            </div>
          )}
        </div>

        {/* Notifications / Alerts Panel */}
        <div className="lg:col-span-4 bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Bell className="w-5 h-5 text-[#ff073a]" />
            <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">Price Drop Alerts</h3>
          </div>
          <div className="space-y-3">
            {mockAlerts.map((alert) => (
              <div key={alert.id} className="bg-neutral-950 border border-neutral-900 p-3 rounded-xl flex justify-between items-start gap-2.5">
                <div>
                  <p className="text-neutral-200 text-xs font-semibold leading-snug">{alert.title}</p>
                  <span className="text-[9px] text-neutral-500 font-mono mt-1 block">{alert.date}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-neutral-600 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Wishlist Block */}
        <div className="lg:col-span-4 bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Heart className="w-5 h-5 text-red-500" fill="currentColor" />
            <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">My Saved Wishlist ({wishlist.length})</h3>
          </div>

          {wishlist.length > 0 ? (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {wishlist.map((item) => (
                <div key={item.id} className="bg-neutral-950 border border-neutral-900 p-3 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={getOptimizedImageUrl(item.image, 80, 60)}
                      alt={item.name}
                      className="w-10 h-10 rounded object-cover bg-neutral-900 border border-neutral-800"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="text-white text-xs font-bold truncate max-w-[120px]">{item.name}</p>
                      <p className="text-[#ff073a] text-[10px] font-mono font-semibold">₹{item.price.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveFromWishlist(item)}
                    className="text-neutral-500 hover:text-red-400 p-1.5 border border-neutral-900 hover:border-neutral-800 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-32 border border-dashed border-neutral-800 rounded-2xl flex items-center justify-center text-center text-neutral-600 text-xs">
              No wishlisted items yet.
            </div>
          )}
        </div>

        {/* Purchase Orders */}
        <div className="lg:col-span-4 bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Package className="w-5 h-5 text-[#ff073a]" />
            <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">My Secure Orders History</h3>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {mockOrders.map((ord) => (
              <div key={ord.id} className="bg-neutral-950 border border-neutral-900 p-3.5 rounded-xl flex justify-between items-center gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white text-xs font-bold font-mono truncate">{ord.id}</span>
                    <span className={`text-[8px] font-bold font-mono px-1.5 py-0.5 rounded-full shrink-0 ${
                      ord.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-[#ff073a]/10 text-[#ff073a]'
                    }`}>
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-neutral-400 text-[11px] truncate">{ord.item}</p>
                </div>
                <div className="text-right font-mono text-[11px] shrink-0">
                  <p className="text-white font-bold">₹{ord.total.toLocaleString('en-IN')}</p>
                  <p className="text-neutral-500 text-[9px]">{ord.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chatbot Assistant Corner */}
        <div className="lg:col-span-4 bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
              <MessageSquare className="w-5 h-5 text-[#ff073a]" />
              <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">AI Chatbot Corner</h3>
            </div>
            
            <p className="text-[11px] text-neutral-400 leading-normal">
              Ask specifications, account status, or components compatibility queries.
            </p>

            {/* Suggested Prompt Chips */}
            <div className="flex flex-wrap gap-1">
              {suggestedQueries.map((query) => (
                <button
                  key={query}
                  onClick={() => {
                    setChatInput(query);
                    handleDashboardAsk(query);
                  }}
                  className="text-[9px] font-mono text-neutral-400 hover:text-[#ff073a] bg-neutral-950 hover:bg-[#ff073a]/5 border border-neutral-800 hover:border-[#ff073a]/30 px-2 py-0.5 rounded transition-all cursor-pointer truncate max-w-full"
                  title={query}
                >
                  {query}
                </button>
              ))}
            </div>

            {/* Loader / Response Area */}
            {isChatLoading ? (
              <div className="bg-neutral-950 border border-neutral-900/50 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[120px] text-center space-y-2">
                <div className="relative">
                  <div className="w-5 h-5 border border-[#ff073a]/30 border-t-[#ff073a] rounded-full animate-spin"></div>
                  <div className="absolute inset-0 bg-[#ff073a]/10 rounded-full blur-md animate-pulse"></div>
                </div>
                <span className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest animate-pulse">
                  Consulting Lithos AI...
                </span>
              </div>
            ) : chatResponse ? (
              <div className="bg-neutral-950 border border-neutral-900 rounded-2xl p-3.5 max-h-[160px] overflow-y-auto custom-scrollbar relative">
                <button 
                  onClick={() => setChatResponse('')}
                  className="absolute top-2 right-2 text-neutral-500 hover:text-white text-[9px] font-mono hover:underline cursor-pointer"
                >
                  Clear
                </button>
                <div className="space-y-1">{renderDashboardChatContent(chatResponse)}</div>
              </div>
            ) : null}
          </div>

          <div className="space-y-2.5 pt-2">
            {/* Input Bar */}
            <div className="flex gap-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleDashboardAsk(chatInput)}
                placeholder="Ask Lithos Bot..."
                className="flex-1 bg-neutral-950 text-white border border-neutral-800 rounded-xl px-3 py-1.5 text-xs focus:outline-hidden focus:border-[#ff073a] transition-all placeholder-neutral-600"
              />
              <button
                onClick={() => handleDashboardAsk(chatInput)}
                disabled={!chatInput.trim() || isChatLoading}
                className="bg-[#ff073a] hover:bg-[#cc002e] disabled:opacity-40 text-white px-2.5 py-1.5 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Trigger Button to launch floating Chatbot drawer */}
            <button
              onClick={triggerFullChat}
              className="w-full bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white text-[9px] font-mono font-bold uppercase tracking-wider py-2 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5 text-[#ff073a]" />
              <span>Open Full Chat Panel</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
