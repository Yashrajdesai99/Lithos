import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import { ArrowUp, ArrowUpRight, Copy, Check } from 'lucide-react';

type FooterView = 'geology' | 'catalog' | 'builder' | 'finance' | 'dashboard';

interface LithosFooterProps {
  productCount: number;
  onNavigate: (view: FooterView) => void;
  onSelectCategory: (category: string) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const CONTACT_EMAIL = 'yashrajdesai044@gmail.com';
const CATEGORIES = ['Processors', 'Graphics Cards', 'Motherboards', 'Storage', 'RAM', 'Combos'];
const LETTERS = ['L', 'i', 't', 'h', 'o', 's'];

/**
 * Full-bleed live 3D perspective geological contour terrain.
 * Renders unmistakable, silky flowing obsidian & liquid-silver elevation ridges
 * that breathe continuously and physically rise into smooth peaks under the cursor.
 * Zero red gradients. Zero idle CPU (pauses automatically when scrolled off-screen).
 */
function TopographicTerrainCanvas({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
}) {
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
    let visible = false;
    let t = 0;

    // Smoothed pointer state for buttery spring inertia
    let sx = 0.5;
    let sy = 0.55;
    let sStrength = 0;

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

    const drawFrame = () => {
      if (!reduced) t += 0.011;

      const ptr = pointerRef.current;
      const targetStrength = ptr.active ? 1 : 0;
      sStrength += (targetStrength - sStrength) * 0.065;
      if (ptr.active) {
        sx += (ptr.x - sx) * 0.09;
        sy += (ptr.y - sy) * 0.09;
      }

      ctx.clearRect(0, 0, width, height);

      const ROWS = 26;
      const COLS = Math.min(110, Math.max(56, Math.floor(width / 14)));
      const horizonY = height * 0.14;
      const depthSpan = height * 0.92;

      // Render back-to-front so nearer solid obsidian strata naturally occlude distant ridges
      for (let r = 0; r < ROWS; r++) {
        const depth = r / (ROWS - 1); // 0 = far, 1 = near
        const persp = Math.pow(depth, 1.48);
        const baseY = horizonY + persp * depthSpan;
        const amp = (18 + persp * 54);
        const spread = 1 + persp * 0.14;

        const ptsX: number[] = [];
        const ptsY: number[] = [];
        for (let c = 0; c <= COLS; c++) {
          const u = c / COLS;
          const x = (u - 0.5) * width * spread + width * 0.5;

          // Layered harmonic geology waves (smooth organic ridges)
          const phase = u * 7.5 + r * 0.42;
          const w1 = Math.sin(phase + t) * 0.58;
          const w2 = Math.cos(u * 13.0 - r * 0.28 + t * 0.72) * 0.26;
          const w3 = Math.sin(u * 3.4 + r * 0.65 - t * 0.4) * 0.4;
          const envelope = Math.sin(u * Math.PI);

          // Live cursor-driven monolithic peak elevation
          const dx = u - sx;
          const dy = depth - sy;
          const dist2 = dx * dx * 3.6 + dy * dy * 2.2;
          const peak = Math.exp(-dist2 * 9.5) * 86 * sStrength * (0.45 + persp * 0.65);

          ptsX.push(x);
          ptsY.push(baseY - (w1 + w2 + w3) * amp * (0.35 + envelope * 0.65) - peak);
        }

        // Solid obsidian occlusion fill beneath each ridge creates crisp 3D depth separation
        ctx.beginPath();
        ctx.moveTo(ptsX[0], ptsY[0]);
        for (let c = 1; c <= COLS; c++) ctx.lineTo(ptsX[c], ptsY[c]);
        ctx.lineTo(width * 1.15, height + 20);
        ctx.lineTo(-width * 0.15, height + 20);
        ctx.closePath();
        const shade = Math.floor(3 + (1 - depth) * 7);
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 2})`;
        ctx.fill();

        // Stroke only the upper ridge line in crisp luminous silver (zero side/bottom borders)
        ctx.beginPath();
        ctx.moveTo(ptsX[0], ptsY[0]);
        for (let c = 1; c <= COLS; c++) ctx.lineTo(ptsX[c], ptsY[c]);
        const lineAlpha = 0.08 + Math.pow(depth, 1.15) * 0.46;
        ctx.strokeStyle =
          r === ROWS - 1
            ? `rgba(255, 255, 255, 0.58)`
            : r % 6 === 0
              ? `rgba(255, 255, 255, ${Math.min(0.62, lineAlpha + 0.14)})`
              : `rgba(214, 218, 226, ${lineAlpha})`;
        ctx.lineWidth = r % 6 === 0 || r === ROWS - 1 ? 1.35 : 0.9;
        ctx.stroke();
      }

      if (!reduced && visible) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const start = () => {
      if (rafId === null) {
        drawFrame();
      }
    };

    resize();
    drawFrame();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced || !visible) drawFrame();
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !reduced) start();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    return () => {
      visible = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full block"
    />
  );
}

function FooterLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="group relative inline-flex items-center gap-1.5 text-[14px] text-neutral-300 hover:text-white transition-colors duration-200 cursor-pointer py-1"
      >
        <span className="relative">
          {label}
          <span
            aria-hidden="true"
            className="absolute left-0 -bottom-0.5 h-px w-full bg-white origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
        </span>
        <ArrowUpRight className="w-3.5 h-3.5 text-[#ff073a] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]" />
      </button>
    </li>
  );
}

export default function LithosFooter({
  productCount,
  onNavigate,
  onSelectCategory,
  onOpenAbout,
  onOpenContact,
}: LithosFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const terrainStageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.55, active: false });
  const [copied, setCopied] = useState(false);
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);
  const prefersReduced = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 24,
    restDelta: 0.001,
  });

  // Dramatic architectural scroll tension on the monumental wordmark
  const wordmarkY = useTransform(smooth, [0, 1], [110, 0]);
  const wordmarkScale = useTransform(smooth, [0, 1], [0.92, 1]);
  const wordmarkOpacity = useTransform(smooth, [0.15, 0.78], [0.25, 1]);
  const topLineScaleX = useTransform(smooth, [0, 0.8], [0.05, 1]);

  const handleStageMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = terrainStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      active: true,
    };
  }, []);

  const handleStageLeave = useCallback(() => {
    pointerRef.current.active = false;
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard blocked silently
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      onMouseMove={handleStageMove}
      onMouseLeave={handleStageLeave}
      className="relative z-10 mt-24 bg-[#030305] overflow-hidden"
    >
      {/* Razor-sharp expanding top hairline */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scaleX: topLineScaleX, transformOrigin: '50% 50%' }}
        className="w-full h-px bg-white/20 will-change-transform"
      />

      {/* 1. Open Editorial Directory — clean hairline architecture, ZERO boxed cards */}
      <div className="relative z-20 max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 pt-20 sm:pt-24 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 pb-16 border-b border-white/[0.09]">
          {/* Left Editorial Statement + Direct Email */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="lg:col-span-5 flex flex-col justify-between gap-8"
          >
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <motion.svg
                  whileHover={prefersReduced ? undefined : { rotate: 90, scale: 1.08 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="w-6 h-6 text-[#ff073a] cursor-pointer"
                  viewBox="0 0 256 256"
                  fill="currentColor"
                  onClick={scrollToTop}
                >
                  <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
                </motion.svg>
                <span className="font-mono text-xs text-neutral-400 tracking-[0.14em]">
                  LITHOS · {productCount} INDEXED SKUS
                </span>
              </div>

              <h2 className="font-playfair italic text-4xl sm:text-5xl text-white leading-[0.98] text-balance max-w-md">
                Engineered from raw earth to pure silicon.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('builder')}
                className="group relative overflow-hidden inline-flex items-center gap-2.5 px-6 h-11 rounded-full bg-white text-[#030305] text-xs font-semibold cursor-pointer transition-transform duration-200 active:scale-95"
              >
                <span className="relative z-10">Build a Rig</span>
                <ArrowUpRight className="relative z-10 w-3.5 h-3.5 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-5 h-11 rounded-full border border-white/[0.14] hover:border-white/35 text-xs font-mono text-neutral-300 hover:text-white cursor-pointer transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{CONTACT_EMAIL}</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Right Asymmetric 3-Column Navigation */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-10 lg:pl-12">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.06, ease: EASE }}
              className="space-y-4"
            >
              <h4 className="font-mono text-[11px] text-neutral-500 tracking-[0.14em]">
                Explore
              </h4>
              <ul className="space-y-1.5">
                <FooterLink label="Geology" onClick={() => onNavigate('geology')} />
                <FooterLink label="Hardware Store" onClick={() => onNavigate('catalog')} />
                <FooterLink label="AI Rig Builder" onClick={() => onNavigate('builder')} />
                <FooterLink label="EMI Finance" onClick={() => onNavigate('finance')} />
              </ul>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
              className="space-y-4"
            >
              <h4 className="font-mono text-[11px] text-neutral-500 tracking-[0.14em]">
                Hardware
              </h4>
              <ul className="space-y-1.5">
                {CATEGORIES.map((cat) => (
                  <FooterLink
                    key={cat}
                    label={cat}
                    onClick={() => {
                      onSelectCategory(cat);
                      onNavigate('catalog');
                    }}
                  />
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
              className="space-y-4 col-span-2 sm:col-span-1"
            >
              <h4 className="font-mono text-[11px] text-neutral-500 tracking-[0.14em]">
                Company
              </h4>
              <ul className="space-y-1.5">
                <FooterLink label="About Lithos" onClick={onOpenAbout} />
                <FooterLink label="Contact" onClick={onOpenContact} />
                <FooterLink label="Account & Orders" onClick={() => onNavigate('dashboard')} />
              </ul>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 2. Monumental Live 3D Topographic Terrain + Solid Chrome Monolith Wordmark */}
      <div
        ref={terrainStageRef}
        className="relative w-full min-h-[260px] sm:min-h-[380px] lg:min-h-[460px] flex flex-col justify-end overflow-hidden"
      >
        {/* Full-bleed live flowing liquid-silver elevation ridges */}
        <TopographicTerrainCanvas pointerRef={pointerRef} />

        {/* Subtle top fade so directory transitions cleanly into the dark horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-[#030305] to-transparent z-[1]"
        />

        {/* Monumental solid-white/chrome rising Lithos wordmark (no hollow invisible stroke!) */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: wordmarkY, scale: wordmarkScale, opacity: wordmarkOpacity }
          }
          className="relative z-10 w-full flex items-end justify-center px-2 sm:px-6 pb-3 sm:pb-6 select-none will-change-transform"
        >
          <div className="flex items-end justify-center w-full max-w-[1520px] leading-[0.82]">
            {LETTERS.map((char, idx) => {
              const isHovered = hoveredLetter === idx;
              const isNeighbor = hoveredLetter !== null && Math.abs(hoveredLetter - idx) === 1;
              return (
                <motion.span
                  key={`${char}-${idx}`}
                  onMouseEnter={() => setHoveredLetter(idx)}
                  onMouseLeave={() => setHoveredLetter(null)}
                  initial={prefersReduced ? false : { y: 90, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  animate={
                    prefersReduced
                      ? undefined
                      : isHovered
                        ? { y: -22, scale: 1.07 }
                        : isNeighbor
                          ? { y: -8, scale: 1.02 }
                          : { y: 0, scale: 1 }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: isHovered || isNeighbor ? 380 : 150,
                    damping: isHovered || isNeighbor ? 20 : 22,
                    delay: hoveredLetter === null ? idx * 0.055 : 0,
                  }}
                  className="inline-block font-playfair italic text-[clamp(4.8rem,22vw,18.5rem)] tracking-[-0.045em] cursor-default will-change-transform"
                  style={{
                    color: isHovered ? '#ffffff' : 'rgba(245, 246, 250, 0.92)',
                    textShadow: '0 24px 60px rgba(0, 0, 0, 0.9)',
                  }}
                >
                  {char}
                </motion.span>
              );
            })}
          </div>
        </motion.div>

        {/* Crisp Bedrock Bar anchored directly at the bottom seam */}
        <div className="relative z-20 w-full border-t border-white/[0.12] bg-[#030305]/80 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 py-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-neutral-400">
            <div className="flex items-center gap-4">
              <span className="text-neutral-300">© 2026 Lithos</span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span className="font-mono tabular-nums text-neutral-500">INR Storefront</span>
            </div>

            <motion.button
              type="button"
              onClick={scrollToTop}
              whileHover={prefersReduced ? undefined : { y: -1 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="group relative overflow-hidden inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-white/[0.18] text-xs font-semibold text-white hover:text-[#030305] cursor-pointer transition-colors duration-300"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
              <span className="relative z-10">Back to top</span>
              <span className="relative z-10 w-4 h-4 overflow-hidden flex items-center justify-center">
                <ArrowUp className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-5" />
                <ArrowUp className="w-3.5 h-3.5 absolute translate-y-5 transition-transform duration-300 group-hover:translate-y-0" />
              </span>
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  );
}
