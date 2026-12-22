import { useState, useEffect, useRef, useMemo, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart, Package, Bell, Trash2, MessageSquare, Send, Bot,
  ChevronRight, LogOut, Cpu, Check, ArrowUpRight, Sparkles,
} from 'lucide-react';
import { Product, SavedBuild } from '../types';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from '../utils/imageOptimizer';
import { GlassButton, GlassCounter } from './liquid-glass';
import SpotlightTilt from './SpotlightTilt';

export interface DashboardOrder {
  id: string;
  date: string;
  total: number;
  status: string;
  item: string;
}

interface UserDashboardProps {
  wishlist: Product[];
  savedBuilds: SavedBuild[];
  orders?: DashboardOrder[];
  onRemoveFromWishlist: (p: Product) => void;
  onLoadBuild: (build: Record<string, Product>) => void;
  onRemoveBuild: (id: string) => void;
  currentUser?: { email: string; name: string } | null;
  onLogout?: () => void;
}

type AccountTab = 'overview' | 'rigs' | 'orders' | 'wishlist' | 'assistant';

const EASE = [0.16, 1, 0.3, 1] as const;

const ORDER_STEPS = ['Ordered', 'Packed', 'In Transit', 'Delivered'];

function getOrderStageIndex(status: string): number {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return 3;
  if (s.includes('transit') || s.includes('ship')) return 2;
  if (s.includes('pack') || s.includes('process')) return 1;
  return 0;
}

/**
 * Subtle high-DPI flowing contour ribbon canvas behind the member profile header.
 * Pure silver/white architectural lines reacting gently to pointer position. Zero red gradients.
 */
function ProfileWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let t = 0;
    let mx = 0.5;
    let my = 0.5;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = (e.clientX - rect.left) / Math.max(1, rect.width);
      my = (e.clientY - rect.top) / Math.max(1, rect.height);
    };

    let visible = true;
    const schedule = () => {
      if (!reduced && visible && !document.hidden && rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const lines = 7;
    const draw = () => {
      rafId = null;
      if (!visible || document.hidden) return;
      if (!reduced) t += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let l = 0; l < lines; l++) {
        const yBase = height * (0.28 + (l / (lines - 1)) * 0.62);
        const amp = 10 + (l % 3) * 5;
        const freq = 0.0045 + l * 0.0006;
        const alpha = 0.035 + (l === 3 ? 0.05 : 0.015);

        ctx.beginPath();
        for (let x = 0; x <= width; x += 14) {
          const dist = Math.abs(x / Math.max(1, width) - mx);
          const cursorLift = Math.exp(-dist * dist * 16) * (my - 0.5) * -28;
          const y =
            yBase +
            Math.sin(x * freq + t + l * 0.65) * amp +
            Math.cos(x * freq * 0.6 - t * 0.7) * (amp * 0.45) +
            cursorLift;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.lineWidth = l === 3 ? 1.1 : 0.75;
        ctx.stroke();
      }

      schedule();
    };

    const onVisibility = () => {
      if (!document.hidden) schedule();
    };
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) schedule();
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    resize();
    draw();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    canvas.parentElement?.addEventListener('mousemove', onMove);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      canvas.parentElement?.removeEventListener('mousemove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block pointer-events-none" />;
}

export default function UserDashboard({
  wishlist,
  savedBuilds,
  orders = [],
  onRemoveFromWishlist,
  onLoadBuild,
  onRemoveBuild,
  currentUser,
  onLogout,
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<AccountTab>('overview');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [loadedRigId, setLoadedRigId] = useState<string | null>(null);

  const seedOrders: DashboardOrder[] = [
    { id: 'ORD-2026-9932', date: '2026-06-15', total: 11500, status: 'Delivered', item: 'Corsair DDR5 RAM 32GB' },
    { id: 'ORD-2026-4412', date: '2026-06-20', total: 49999, status: 'In Transit', item: 'Intel Core i9-14900K Processor' },
  ];
  const allOrders = useMemo(() => [...orders, ...seedOrders], [orders]);

  const wishlistTotal = useMemo(
    () => wishlist.reduce((acc, p) => acc + p.price, 0),
    [wishlist]
  );

  const activeOrderCount = useMemo(
    () => allOrders.filter((o) => !o.status.toLowerCase().includes('deliver')).length,
    [allOrders]
  );

  const initials = useMemo(() => {
    const raw = (currentUser?.name || currentUser?.email || 'M').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return raw.slice(0, 2).toUpperCase();
  }, [currentUser]);

  const alerts = [
    { id: '1', title: 'Price drop on ASUS OLED gaming monitor', date: 'Today' },
    { id: '2', title: 'Intel Core i9-14900K is back in stock', date: 'Yesterday' },
  ];

  // Quick Assistant state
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
    } catch {
      setChatResponse(
        'Could not reach the assistant right now. Ask a hardware question anytime using the full chat drawer.'
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  const triggerFullChat = () => {
    window.dispatchEvent(
      new CustomEvent('open-lithos-chat', {
        detail: { message: activeQuery || chatInput || 'Hello', immediate: true },
      })
    );
  };

  const handleLoadRig = (id: string, components: Record<string, Product>) => {
    onLoadBuild(components);
    setLoadedRigId(id);
    window.setTimeout(() => setLoadedRigId((prev) => (prev === id ? null : prev)), 1100);
  };

  const renderReply = (text: string): ReactNode =>
    text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-1.5" />;
      if (/^#{1,6}\s/.test(trimmed)) {
        return (
          <h4 key={i} className="text-white font-semibold text-xs mt-2.5 mb-1">
            {trimmed.replace(/^#{1,6}\s*/, '')}
          </h4>
        );
      }
      return (
        <p key={i} className="text-neutral-300 text-xs leading-relaxed">
          {trimmed.replace(/\*\*/g, '')}
        </p>
      );
    });

  const tabs: { id: AccountTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'rigs', label: 'Saved Rigs', count: savedBuilds.length },
    { id: 'orders', label: 'Orders', count: allOrders.length },
    { id: 'wishlist', label: 'Wishlist', count: wishlist.length },
    { id: 'assistant', label: 'Assistant' },
  ];

  const suggestedQueries = [
    'EMI plans on ₹1.5L',
    'Compare RTX 4070 vs 4080',
    'Best CPU for coding',
  ];

  const renderOrderCard = (ord: DashboardOrder) => {
    const stageIdx = getOrderStageIndex(ord.status);
    const delivered = stageIdx === 3;
    const isExpanded = expandedOrderId === ord.id;
    const progress = stageIdx / (ORDER_STEPS.length - 1);

    return (
      <div key={ord.id} className="py-4 first:pt-1 last:pb-1">
        <button
          type="button"
          onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
          className="w-full text-left flex items-start justify-between gap-4 cursor-pointer group"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-white">{ord.id}</span>
              <span className="text-white/20">·</span>
              <span className={delivered ? 'text-emerald-400 font-medium' : 'text-[#ff073a] font-medium'}>
                {ord.status}
              </span>
            </div>
            <p className="text-neutral-300 text-xs sm:text-sm truncate group-hover:text-white transition-colors">
              {ord.item}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-white font-mono text-sm font-semibold tabular-nums">
              ₹{ord.total.toLocaleString('en-IN')}
            </p>
            <p className="text-neutral-500 text-[11px] font-mono mt-0.5">{ord.date}</p>
          </div>
        </button>

        {/* Animated Solid Progress Track */}
        <div className="mt-3 space-y-2">
          <div className="relative h-[2px] w-full bg-white/[0.08] rounded-full overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: progress }}
              transition={{ duration: 0.7, ease: EASE }}
              style={{ transformOrigin: 'left' }}
              className={`h-full w-full ${delivered ? 'bg-emerald-400' : 'bg-[#ff073a]'}`}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono">
            {ORDER_STEPS.map((step, i) => (
              <span
                key={step}
                className={i <= stageIdx ? 'text-neutral-200' : 'text-neutral-600'}
              >
                {step}
              </span>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="pt-3 mt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
                <span>
                  {delivered
                    ? 'Delivered and covered under standard manufacturer warranty.'
                    : 'Shipment dispatched from regional warehouse with tracking enabled.'}
                </span>
                <span className="font-mono text-neutral-300">Paid via INR checkout</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderSavedRigRow = (build: SavedBuild) => {
    const parts = Object.values(build.components).filter(Boolean) as Product[];
    const rigValue = parts.reduce((sum, p) => sum + p.price, 0);
    const isLoaded = loadedRigId === build.id;

    return (
      <motion.div
        layout
        key={build.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h4 className="text-white text-base font-display font-semibold">{build.name}</h4>
            <span className="text-xs font-mono text-neutral-400">{build.purpose}</span>
          </div>
          <p className="text-xs text-neutral-300 font-mono tabular-nums">
            Target ₹{build.budget.toLocaleString('en-IN')} · Total ₹{rigValue.toLocaleString('en-IN')} · {parts.length} parts
          </p>
          <p className="text-[11px] text-neutral-500 leading-relaxed line-clamp-1">
            {parts.map((c) => `${c.brand} ${c.category}`).join(' · ')}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => handleLoadRig(build.id, build.components)}
            className={`flex-1 sm:flex-none h-9 px-4 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
              isLoaded
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-white/[0.08] hover:bg-[#ff073a] border-white/[0.1] hover:border-[#ff073a] text-white'
            }`}
          >
            {isLoaded ? <Check className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
            <span>{isLoaded ? 'Added to cart' : 'Load rig'}</span>
          </button>
          <button
            type="button"
            onClick={() => onRemoveBuild(build.id)}
            aria-label={`Remove ${build.name}`}
            className="text-neutral-500 hover:text-rose-400 p-2 rounded-xl hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Monumental Optical Glass Profile Header with Live Contour Wave Canvas */}
      <SpotlightTilt
        maxTilt={1.2}
        className="relative overflow-hidden optical-glass-strong rounded-[30px] border border-white/[0.09]"
      >
        <div className="absolute inset-0 opacity-90">
          <ProfileWaveCanvas />
        </div>

        <div className="relative z-10 p-6 sm:p-9 space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/[0.07] border border-white/20 flex items-center justify-center font-display text-xl sm:text-2xl font-semibold text-white shrink-0">
                {initials}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono text-neutral-400">Member account · Synced</p>
                <h2 className="text-white text-2xl sm:text-3xl font-playfair italic leading-tight">
                  Welcome back, {currentUser?.name || 'Member'}
                </h2>
                <p className="text-neutral-400 text-xs font-mono">
                  {currentUser?.email || ''}
                </p>
              </div>
            </div>

            {onLogout && (
              <GlassButton
                material="clear"
                size="sm"
                tint={0.22}
                icon={<LogOut className="w-3.5 h-3.5" />}
                iconPosition="start"
                onClick={onLogout}
                className="text-xs font-semibold text-white px-4 shrink-0"
              >
                Sign out
              </GlassButton>
            )}
          </div>

          {/* 4-Column Tabular KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-6 border-t border-white/[0.09]">
            <div>
              <span className="text-[11px] font-mono text-neutral-500 block">Saved rigs</span>
              <span className="text-white font-mono text-2xl font-semibold tabular-nums mt-1 inline-flex items-center">
                <GlassCounter value={savedBuilds.length} follow />
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono text-neutral-500 block">Active orders</span>
              <span className="text-white font-mono text-2xl font-semibold tabular-nums mt-1 inline-flex items-center">
                <GlassCounter value={activeOrderCount} follow />
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono text-neutral-500 block">Wishlist value</span>
              <span className="text-white font-mono text-2xl font-semibold tabular-nums mt-1 inline-flex items-center">
                ₹<GlassCounter value={wishlistTotal} follow locales="en-IN" />
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono text-neutral-500 block">Rewards balance</span>
              <span className="text-white font-mono text-2xl font-semibold tabular-nums mt-1 inline-flex items-center">
                <GlassCounter value={4200} follow locales="en-IN" />
                <span className="text-xs text-neutral-500 ml-1">pts</span>
              </span>
            </div>
          </div>
        </div>
      </SpotlightTilt>

      {/* Spring-Animated Account Tab Bar */}
      <div className="optical-glass rounded-2xl p-1.5 overflow-hidden">
        <div
          className="flex items-center gap-1 overflow-x-auto scrollbar-none"
          role="tablist"
          aria-label="Account sections"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer transition-colors duration-200 ${
                  active ? 'text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="account-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`relative z-10 font-mono text-[10px] tabular-nums ${
                      active ? 'text-black/60' : 'text-neutral-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Area */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Saved Rigs Preview */}
            <div className="lg:col-span-7 optical-glass rounded-[26px] p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#ff073a]" />
                  <h3 className="text-white text-sm font-display font-semibold">Saved Rigs</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('rigs')}
                  className="text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors"
                >
                  View all
                </button>
              </div>

              {savedBuilds.length > 0 ? (
                <div className="divide-y divide-white/[0.07]">
                  <AnimatePresence>{savedBuilds.slice(0, 3).map(renderSavedRigRow)}</AnimatePresence>
                </div>
              ) : (
                <div className="h-44 rounded-2xl border border-dashed border-white/[0.09] flex flex-col items-center justify-center text-center p-4 gap-1.5">
                  <Cpu className="w-5 h-5 text-neutral-500" />
                  <span className="text-neutral-200 text-xs font-medium">No saved rigs yet</span>
                  <p className="text-[11px] text-neutral-500 max-w-xs">
                    Save a build inside the AI Builder and it will appear here.
                  </p>
                </div>
              )}
            </div>

            {/* Price Alerts */}
            <div className="lg:col-span-5 optical-glass rounded-[26px] p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3.5">
                <Bell className="w-4 h-4 text-[#ff073a]" />
                <h3 className="text-white text-sm font-display font-semibold">Alerts</h3>
              </div>
              <div className="divide-y divide-white/[0.07]">
                {alerts.map((alert) => (
                  <div key={alert.id} className="py-3.5 first:pt-1 last:pb-1 flex justify-between items-start gap-3">
                    <div>
                      <p className="text-neutral-200 text-xs sm:text-sm font-medium leading-snug">
                        {alert.title}
                      </p>
                      <span className="text-[11px] text-neutral-500 font-mono mt-1 block">
                        {alert.date}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
                  </div>
                ))}
              </div>
            </div>

            {/* Order History with Tracking Bars */}
            <div className="lg:col-span-7 optical-glass rounded-[26px] p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-[#ff073a]" />
                  <h3 className="text-white text-sm font-display font-semibold">Recent Orders</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors"
                >
                  Track all
                </button>
              </div>
              <div className="divide-y divide-white/[0.07]">
                {allOrders.slice(0, 3).map(renderOrderCard)}
              </div>
            </div>

            {/* Wishlist Preview */}
            <div className="lg:col-span-5 optical-glass rounded-[26px] p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4 text-[#ff073a]" fill="currentColor" />
                  <h3 className="text-white text-sm font-display font-semibold">Wishlist</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('wishlist')}
                  className="text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors"
                >
                  Manage
                </button>
              </div>

              {wishlist.length > 0 ? (
                <div className="divide-y divide-white/[0.07]">
                  <AnimatePresence>
                    {wishlist.slice(0, 4).map((item) => (
                      <motion.div
                        layout
                        key={item.id}
                        exit={{ opacity: 0, x: -12 }}
                        className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getOptimizedImageUrl(item.image, 128, 80)}
                            alt={item.name}
                            className="w-14 h-11 rounded-xl object-cover bg-[#08080c] border border-white/[0.07] shrink-0"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                            }}
                          />
                          <div className="min-w-0">
                            <p className="text-white text-xs font-semibold truncate">{item.name}</p>
                            <p className="text-neutral-300 text-[11px] font-mono tabular-nums mt-0.5">
                              ₹{item.price.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveFromWishlist(item)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="text-neutral-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="h-44 rounded-2xl border border-dashed border-white/[0.09] flex items-center justify-center text-center text-neutral-500 text-xs">
                  No saved items yet.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'rigs' && (
          <motion.div
            key="rigs"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="optical-glass rounded-[26px] p-6 sm:p-8 space-y-4"
          >
            <h3 className="text-white text-lg font-display font-semibold border-b border-white/[0.08] pb-3.5">
              All Saved Rigs ({savedBuilds.length})
            </h3>
            {savedBuilds.length > 0 ? (
              <div className="divide-y divide-white/[0.07]">
                <AnimatePresence>{savedBuilds.map(renderSavedRigRow)}</AnimatePresence>
              </div>
            ) : (
              <div className="py-16 text-center text-neutral-500 text-sm">
                Save any custom configuration from the AI Builder to reload it anytime.
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'orders' && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="optical-glass rounded-[26px] p-6 sm:p-8 space-y-4"
          >
            <h3 className="text-white text-lg font-display font-semibold border-b border-white/[0.08] pb-3.5">
              Order History & Tracking ({allOrders.length})
            </h3>
            <div className="divide-y divide-white/[0.07]">{allOrders.map(renderOrderCard)}</div>
          </motion.div>
        )}

        {activeTab === 'wishlist' && (
          <motion.div
            key="wishlist"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="space-y-5"
          >
            {wishlist.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <AnimatePresence mode="popLayout">
                  {wishlist.map((item) => (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.28, ease: EASE }}
                    >
                      <SpotlightTilt
                        maxTilt={2.2}
                        className="optical-glass rounded-[22px] overflow-hidden h-full flex flex-col"
                      >
                        <div className="aspect-[4/3] w-full bg-[#08080c] border-b border-white/[0.06] overflow-hidden">
                          <img
                            src={getOptimizedImageUrl(item.image, 440, 82)}
                            alt={item.name}
                            className="w-full h-full object-cover object-center"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                            }}
                          />
                        </div>
                        <div className="p-4 flex items-center justify-between gap-3 flex-1">
                          <div className="min-w-0">
                            <p className="text-[11px] text-neutral-400">
                              {item.brand} · {item.category}
                            </p>
                            <p className="text-white text-sm font-semibold truncate mt-0.5">
                              {item.name}
                            </p>
                            <p className="text-neutral-200 font-mono text-sm font-semibold tabular-nums mt-1">
                              ₹{item.price.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveFromWishlist(item)}
                            aria-label={`Remove ${item.name}`}
                            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-neutral-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </SpotlightTilt>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="optical-glass rounded-[26px] py-16 text-center text-neutral-500 text-sm">
                Your wishlist is empty. Save hardware from the Store to compare prices here.
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'assistant' && (
          <motion.div
            key="assistant"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="optical-glass rounded-[26px] p-6 sm:p-8 space-y-6 max-w-3xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#ff073a]" />
                <h3 className="text-white text-base font-display font-semibold">Hardware Assistant</h3>
              </div>
              <GlassButton
                material="clear"
                size="sm"
                tint={0.22}
                icon={<Bot className="w-3.5 h-3.5 text-[#ff073a]" />}
                iconPosition="start"
                onClick={triggerFullChat}
                className="text-xs font-semibold text-white"
              >
                Open full chat
              </GlassButton>
            </div>

            <div className="flex flex-wrap gap-2">
              {suggestedQueries.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setChatInput(q);
                    handleDashboardAsk(q);
                  }}
                  className="text-xs text-neutral-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {isChatLoading ? (
              <div className="py-8 flex items-center justify-center gap-3 text-xs text-neutral-400 font-mono">
                <div className="w-4 h-4 border-2 border-white/10 border-t-[#ff073a] rounded-full animate-spin" />
                <span>Checking answer...</span>
              </div>
            ) : chatResponse ? (
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                {renderReply(chatResponse)}
              </div>
            ) : null}

            <div className="flex gap-2.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleDashboardAsk(chatInput)}
                placeholder="Ask about compatibility, pricing, or specs..."
                className="flex-1 bg-white/[0.04] text-white border border-white/[0.1] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition-colors placeholder-neutral-500"
              />
              <button
                type="button"
                onClick={() => handleDashboardAsk(chatInput)}
                disabled={!chatInput.trim() || isChatLoading}
                aria-label="Send message"
                className="w-12 h-12 bg-[#ff073a] hover:bg-[#e00634] disabled:opacity-40 text-white rounded-xl flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
