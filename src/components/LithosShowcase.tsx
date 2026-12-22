import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import { ArrowRight, Eye, ShoppingCart, Cpu, Layers, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from '../utils/imageOptimizer';
import { GlassActionButton, GlassButton } from './liquid-glass';
import SpotlightTilt from './SpotlightTilt';

interface LithosShowcaseProps {
  products: Product[];
  onExploreCatalog: (category?: string) => void;
  onOpenBuilder: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const JOURNEY_STAGES = [
  {
    index: '01',
    title: 'Quartzite Extraction',
    metric: '98.5% SiO₂',
    detail:
      'High-purity quartzite veins are harvested and screened for trace boron and phosphorus before thermal reduction.',
  },
  {
    index: '02',
    title: 'Monocrystalline Refinement',
    metric: '99.9999999%',
    detail:
      'Electric-arc smelting and Czochralski crystal pulling grow defect-free silicon ingots sliced into mirror-flat wafers.',
  },
  {
    index: '03',
    title: 'EUV Lithography',
    metric: '3nm Class',
    detail:
      'Extreme ultraviolet optics etch billions of FinFET and GAA transistor pathways across dozens of microscopic copper layers.',
  },
  {
    index: '04',
    title: 'Flagship Architecture',
    metric: 'Socket Verified',
    detail:
      'Packaged dies become the desktop processors, tensor accelerators, and ultra-low-latency memory curated inside Lithos.',
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export default function LithosShowcase({
  products,
  onExploreCatalog,
  onOpenBuilder,
  onSelectProduct,
  onAddToCart,
}: LithosShowcaseProps) {
  const journeyRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress: journeyProgress } = useScroll({
    target: journeyRef,
    offset: ['start 75%', 'end 60%'],
  });

  const smoothJourney = useSpring(journeyProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const lineScaleY = useTransform(smoothJourney, [0, 1], [0, 1]);
  const beadTop = useTransform(smoothJourney, [0, 1], ['0%', '100%']);
  const accentShiftY = useTransform(smoothJourney, [0, 1], [30, -30]);

  const flagshipGpu =
    products.find((p) => p.id === 'gpu-nvidia-rtx-4090') ||
    products.find((p) => p.category === 'Graphics Cards') ||
    products[0];
  const flagshipCpu =
    products.find((p) => p.id === 'cpu-intel-i9-14900k') ||
    products.find((p) => p.category === 'Processors') ||
    products[1];
  const flagshipSsd =
    products.find((p) => p.id === 'ssd-samsung-990pro-2tb') ||
    products.find((p) => p.category === 'Storage') ||
    products[2];

  const categoryEntries = [
    {
      label: 'Processors',
      count: products.filter((p) => p.category === 'Processors').length,
      icon: Cpu,
      note: 'Desktop & workstation silicon',
    },
    {
      label: 'Graphics Cards',
      count: products.filter((p) => p.category === 'Graphics Cards').length,
      icon: Sparkles,
      note: 'Ray-tracing & tensor cores',
    },
    {
      label: 'Combos',
      count: products.filter((p) => p.category === 'Combos').length,
      icon: Layers,
      note: 'Matched socket bundles',
    },
  ];

  return (
    <div id="silica-showcase" className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 md:px-12">
      {/* SECTION 2: Silica-to-Silicon 4-Stage Scroll Narrative */}
      <section ref={journeyRef} className="relative py-24 sm:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Heading */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="space-y-4"
            >
              <p className="text-xs font-mono text-[#ff073a] tracking-[0.14em]">
                Silica to Silicon
              </p>
              <h2 className="text-white font-playfair italic text-4xl sm:text-5xl lg:text-6xl leading-[0.98] text-balance">
                Refined from deep strata into pure compute.
              </h2>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-md">
                Every processor, GPU die, and high-speed NAND array inside the Lithos store traces back to the exact crystalline layers explored above.
              </p>
            </motion.div>

            <motion.div
              style={prefersReduced ? undefined : { y: accentShiftY }}
              className="hidden lg:flex items-center gap-6 pt-4 border-t border-white/[0.08] text-xs font-mono text-neutral-400 tabular-nums"
            >
              <div>
                <span className="block text-2xl font-display font-semibold text-white">9N</span>
                <span>Wafer purity</span>
              </div>
              <div className="h-8 w-px bg-white/[0.09]" />
              <div>
                <span className="block text-2xl font-display font-semibold text-white">{products.length}</span>
                <span>Indexed SKUs</span>
              </div>
              <div className="h-8 w-px bg-white/[0.09]" />
              <div>
                <span className="block text-2xl font-display font-semibold text-white">0%</span>
                <span>3m EMI APR</span>
              </div>
            </motion.div>
          </div>

          {/* Right Vertical Progress Rail + 4 Staggered Chapters */}
          <div className="lg:col-span-7 relative pl-7 sm:pl-10">
            {/* Static faint track + spring-damped crimson scroll fill + tracking bead */}
            <div aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-px bg-white/[0.08]" />
            <motion.div
              aria-hidden="true"
              style={{
                scaleY: prefersReduced ? 1 : lineScaleY,
                transformOrigin: 'top',
              }}
              className="absolute left-0 top-2 bottom-2 w-[2px] -ml-[0.5px] bg-[#ff073a] will-change-transform"
            />
            {!prefersReduced && (
              <div aria-hidden="true" className="pointer-events-none absolute left-0 top-2 bottom-2 w-0">
                <motion.div
                  style={{ top: beadTop }}
                  className="absolute -left-[4px] -translate-y-1/2 w-[9px] h-[9px] rounded-full bg-[#ff073a] shadow-[0_0_16px_rgba(255,7,58,0.85)]"
                />
              </div>
            )}

            <div className="divide-y divide-white/[0.08]">
              {JOURNEY_STAGES.map((stage, i) => (
                <motion.article
                  key={stage.index}
                  initial={prefersReduced ? false : { opacity: 0, x: 22, y: 12 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.62, delay: i * 0.055, ease: EASE }}
                  className="py-8 first:pt-0 last:pb-0 group transition-transform duration-300 hover:translate-x-1"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3 mb-2.5">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#ff073a] tabular-nums">
                        {stage.index}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-white group-hover:text-white/95 transition-colors">
                        {stage.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-neutral-300 tabular-nums">
                      {stage.metric}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-400 leading-relaxed max-w-xl pl-8">
                    {stage.detail}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Asymmetric Featured Hardware Bento */}
      <section className="py-12 sm:py-20 space-y-10 border-t border-white/[0.07]">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-5"
        >
          <div className="space-y-2">
            <p className="text-xs font-mono text-neutral-400 tracking-[0.14em]">
              Featured Architecture
            </p>
            <h2 className="font-playfair italic text-white text-3xl sm:text-5xl leading-[1.02]">
              Flagship Silicon Selection
            </h2>
          </div>
          <GlassButton
            material="clear"
            size="md"
            tint={0.26}
            onClick={() => onExploreCatalog('All')}
            className="self-start sm:self-auto text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>Browse All {products.length} Parts</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#ff073a]" />
          </GlassButton>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Dominant Hero Hardware Bento Card (7 cols) */}
          {flagshipGpu && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.72, ease: EASE }}
              className="lg:col-span-7 flex"
            >
              <SpotlightTilt
                maxTilt={2.6}
                className="w-full optical-glass optical-hover glass-sheen rounded-[28px] overflow-hidden flex flex-col justify-between p-6 sm:p-8 group"
              >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#ff073a]">
                    {flagshipGpu.brand} · {flagshipGpu.category}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
                    {flagshipGpu.name}
                  </h3>
                </div>
                <span className="font-mono text-lg sm:text-xl font-semibold text-white tabular-nums shrink-0">
                  ₹{flagshipGpu.price.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectProduct(flagshipGpu)}
                className="relative my-6 aspect-[4/3] sm:aspect-[16/10] w-full rounded-2xl bg-[#08080c] border border-white/[0.06] cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff073a]"
              >
                <img
                  src={getOptimizedImageUrl(flagshipGpu.image, 800, 86)}
                  alt={flagshipGpu.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                  }}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06),transparent_72%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono text-neutral-400">
                  {Object.entries(flagshipGpu.specifications)
                    .slice(0, 3)
                    .map(([k, v]) => (
                      <span key={k} className="truncate max-w-[180px]">
                        <span className="text-neutral-500">{k}:</span>{' '}
                        <span className="text-neutral-200">{String(v)}</span>
                      </span>
                    ))}
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <GlassButton
                    material="clear"
                    size="sm"
                    tint={0.24}
                    onClick={() => onSelectProduct(flagshipGpu)}
                    className="flex-1 sm:flex-none text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect</span>
                  </GlassButton>
                  <GlassButton
                    material="tinted"
                    size="sm"
                    onClick={() => onAddToCart(flagshipGpu)}
                    className="flex-1 sm:flex-none bg-[#ff073a] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </GlassButton>
                </div>
              </div>
              </SpotlightTilt>
            </motion.div>
          )}

          {/* Stacked Secondary Pair (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {[flagshipCpu, flagshipSsd].filter(Boolean).map((item, idx) => (
              <motion.div
                key={item.id}
                initial={prefersReduced ? false : { opacity: 0, y: 24, x: 16 }}
                whileInView={{ opacity: 1, y: 0, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.62, delay: 0.08 + idx * 0.09, ease: EASE }}
                className="flex-1 flex"
              >
                <SpotlightTilt maxTilt={2.8} className="w-full optical-glass optical-hover rounded-[24px] p-5 sm:p-6 flex items-center gap-5 group">
                <button
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl bg-[#08080c] border border-white/[0.06] cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff073a]"
                >
                  <img
                    src={getOptimizedImageUrl(item.image, 360, 84)}
                    alt={item.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                    }}
                    className="w-full h-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                  <div>
                    <p className="text-[11px] font-mono text-neutral-400">
                      {item.brand} · {item.category}
                    </p>
                    <h3
                      onClick={() => onSelectProduct(item)}
                      className="font-display text-lg font-semibold text-white leading-snug mt-1 line-clamp-2 cursor-pointer group-hover:text-[#ff073a] transition-colors"
                    >
                      {item.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.07] mt-3">
                    <span className="font-mono text-sm font-semibold text-white tabular-nums">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToCart(item)}
                      className="text-xs font-semibold text-[#ff073a] hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      Add <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                </SpotlightTilt>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Hairline Category Entry Strip (unboxed, clean editorial rhythm) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] border-y border-white/[0.08]">
          {categoryEntries.map((entry, idx) => {
            const Icon = entry.icon;
            return (
              <motion.button
                key={entry.label}
                type="button"
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE }}
                onClick={() => onExploreCatalog(entry.label)}
                className="flex items-center justify-between gap-4 py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0 text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Icon className="w-4 h-4 text-[#ff073a] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white group-hover:text-[#ff073a] transition-colors">
                      {entry.label}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">{entry.note}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-neutral-400 group-hover:text-white tabular-nums shrink-0">
                  {entry.count} SKUs →
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: Concise Store Entry Callout */}
      <section className="py-14 sm:py-24">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="optical-glass-strong glass-sheen rounded-[32px] p-8 sm:p-12 md:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.06),transparent_68%)]"
          />
          <div className="relative z-10 space-y-3 max-w-xl">
            <p className="text-xs font-mono text-[#ff073a] tracking-[0.14em]">
              Custom Architecture
            </p>
            <h2 className="font-playfair italic text-white text-3xl sm:text-5xl leading-[1.02]">
              Architect a balanced rig in seconds.
            </h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Match socket layouts, DDR5 memory bandwidth, cooling headroom, and power delivery automatically—then checkout with 0% 3-month EMI.
            </p>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <GlassActionButton
              material="tinted"
              size="lg"
              icon={<Sparkles className="w-4 h-4" />}
              pendingLabel="Opening"
              successLabel="Ready"
              resetAfter={1200}
              onAction={() => new Promise<void>((r) => setTimeout(r, 100))}
              sweep={{
                from: 'center',
                colors: ['#3d000e', '#ff073a', '#ff4d6d', '#ffe3e8'],
                change: () => onOpenBuilder(),
              }}
              className="bg-[#ff073a] text-white text-sm font-semibold whitespace-nowrap"
            >
              Launch AI Builder
            </GlassActionButton>
            <GlassButton
              material="clear"
              size="lg"
              tint={0.28}
              onClick={() => onExploreCatalog('All')}
              className="text-white text-sm font-semibold whitespace-nowrap"
            >
              Enter Store
            </GlassButton>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
