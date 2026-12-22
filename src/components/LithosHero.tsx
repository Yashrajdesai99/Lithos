import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useReducedMotion } from 'motion/react';
import { Pickaxe, Cpu, ChevronDown } from 'lucide-react';
import { GlassActionButton, GlassButton, GlassCard } from './liquid-glass';

const BG_IMAGE_1 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85';
const BG_IMAGE_2 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_201152_bba90a12-bf12-459f-91f0-51f237dbaf3b.png&w=1280&q=85';

const SPOTLIGHT_R = 250;

interface LithosHeroProps {
  onStartDigging: () => void;
  onOpenBuilder?: () => void;
}

export default function LithosHero({ onStartDigging, onOpenBuilder }: LithosHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Spring-damped scroll inertia so wheel ticks feel liquid-smooth
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // GPU-composited scroll parallax layers
  const bgY = useTransform(smoothScroll, [0, 1], ['0%', '20%']);
  const bgScale = useTransform(smoothScroll, [0, 1], [1, 1.11]);
  const titleY = useTransform(smoothScroll, [0, 1], ['0%', '-34%']);
  const titleOpacity = useTransform(smoothScroll, [0, 0.7], [1, 0]);
  const cueOpacity = useTransform(smoothScroll, [0, 0.2], [1, 0]);
  const rayY = useTransform(smoothScroll, [0, 1], ['0%', '14%']);

  // Pointer-reactive subtle depth drift (zero React re-renders)
  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const headX = useSpring(useTransform(ptrX, [-1, 1], [-12, 12]), { stiffness: 120, damping: 24 });
  const headY = useSpring(useTransform(ptrY, [-1, 1], [-8, 8]), { stiffness: 120, damping: 24 });
  const cardX = useSpring(useTransform(ptrX, [-1, 1], [8, -8]), { stiffness: 140, damping: 26 });
  const cardY = useSpring(useTransform(ptrY, [-1, 1], [6, -6]), { stiffness: 140, damping: 26 });

  const mouseRef = useRef({ x: -999, y: -999 });
  const smoothRef = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const applyMask = (x: number, y: number) => {
      const el = revealRef.current;
      if (!el) return;
      if (x === -999 || y === -999) {
        el.style.opacity = '0';
        return;
      }
      const gradient = `radial-gradient(circle ${SPOTLIGHT_R}px at ${x}px ${y}px, black 0%, black 38%, rgba(0,0,0,0.72) 58%, rgba(0,0,0,0.34) 76%, transparent 100%)`;
      el.style.maskImage = gradient;
      el.style.webkitMaskImage = gradient;
      el.style.opacity = '1';
    };

    const tick = () => {
      const mouse = mouseRef.current;
      const smooth = smoothRef.current;

      if (mouse.x !== -999 && mouse.y !== -999) {
        const dx = mouse.x - smooth.x;
        const dy = mouse.y - smooth.y;
        if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) {
          smooth.x = mouse.x;
          smooth.y = mouse.y;
          applyMask(smooth.x, smooth.y);
          rafRef.current = null;
          return;
        }
        smooth.x += dx * 0.16;
        smooth.y += dy * 0.16;
        applyMask(smooth.x, smooth.y);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        smooth.x = -999;
        smooth.y = -999;
        applyMask(-999, -999);
        rafRef.current = null;
      }
    };

    const scheduleTick = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const setFromClientPoint = (clientX: number, clientY: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        mouseRef.current = { x, y };
        ptrX.set((x / rect.width) * 2 - 1);
        ptrY.set((y / rect.height) * 2 - 1);
        if (smoothRef.current.x === -999) {
          smoothRef.current = { x, y };
          applyMask(x, y);
        } else {
          scheduleTick();
        }
      } else if (mouseRef.current.x !== -999) {
        mouseRef.current = { x: -999, y: -999 };
        ptrX.set(0);
        ptrY.set(0);
        scheduleTick();
      }
    };

    const handleMouseMove = (e: MouseEvent) => setFromClientPoint(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) setFromClientPoint(touch.clientX, touch.clientY);
    };
    const handleLeave = () => {
      if (mouseRef.current.x !== -999) {
        mouseRef.current = { x: -999, y: -999 };
        scheduleTick();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.body.addEventListener('mouseleave', handleLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleLeave, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleLeave);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#060608] min-h-[640px] h-[100dvh] flex flex-col justify-between px-5 sm:px-10 md:px-14 pt-28 sm:pt-32 pb-10 sm:pb-12"
    >
      {/* Base geological strata image with GPU Ken Burns + continuous scroll parallax */}
      <motion.div
        style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <div
          className="absolute inset-0 bg-center bg-cover bg-no-repeat hero-zoom"
          style={{ backgroundImage: `url(${BG_IMAGE_1})` }}
        />
      </motion.div>

      {/* Contrast scrim ensuring AA legibility across all luminance frames */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-b from-black/72 via-black/26 to-[#060608]"
      />

      {/* Pure CSS crimson atmospheric light shaft with subtle scroll drift */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: rayY }}
        className="absolute inset-0 z-[2] pointer-events-none hero-atmosphere"
      />

      {/* Spotlight strata reveal layer (pauses rAF automatically when idle) */}
      <div className="absolute inset-0 z-[3] pointer-events-none">
        <div
          ref={revealRef}
          className="absolute inset-0 bg-center bg-cover bg-no-repeat transition-opacity duration-300"
          style={{
            backgroundImage: `url(${BG_IMAGE_2})`,
            opacity: 0,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      </div>

      {/* Headline Block — scroll parallax lift + pointer depth drift */}
      <motion.div
        style={prefersReduced ? undefined : { y: titleY, opacity: titleOpacity }}
        className="relative z-10 flex flex-col items-center text-center pointer-events-none mt-4 sm:mt-8 will-change-transform"
      >
        <motion.div style={prefersReduced ? undefined : { x: headX, y: headY }} className="flex flex-col items-center">
        <p
          className="text-xs text-neutral-300 tracking-[0.16em] mb-4 hero-anim hero-fade"
          style={{ animationDelay: '0.12s' }}
        >
          Raw Strata · Engineered Silicon
        </p>
        <h1 className="text-white leading-[0.95] text-balance max-w-4xl">
          <span
            className="block font-playfair italic font-normal text-5xl sm:text-7xl md:text-8xl lg:text-[6.5rem] hero-anim hero-reveal"
            style={{ letterSpacing: '-0.04em', animationDelay: '0.22s' }}
          >
            Layers hold
          </span>
          <span
            className="block font-display font-semibold text-5xl sm:text-7xl md:text-8xl lg:text-[6.5rem] mt-1 hero-anim hero-reveal"
            style={{ letterSpacing: '-0.04em', animationDelay: '0.38s' }}
          >
            tales of time
          </span>
        </h1>
        </motion.div>
      </motion.div>

      {/* Bottom Anchored Row — clean flex split, zero overlap on any screen size */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <motion.div
          style={prefersReduced ? undefined : { x: cardX, y: cardY }}
          className="hidden sm:block max-w-[340px] hero-anim hero-fade"
        >
          <div style={{ animationDelay: '0.6s' }}>
            <GlassCard tint={0.38} blur={5} className="rounded-[24px] p-5 border border-white/12 glass-sheen">
              <p className="text-[14px] text-white/95 leading-relaxed">
                Every stratum of sediment records a chapter of our planet—the same pure quartzite refined into the processors, memory, and silicon systems below.
              </p>
              <p className="mt-3 text-[11px] font-mono text-neutral-300 tabular-nums">
                Move pointer to reveal deeper strata
              </p>
            </GlassCard>
          </div>
        </motion.div>

        {/* Minimal breathing scroll cue */}
        <motion.button
          type="button"
          style={prefersReduced ? undefined : { opacity: cueOpacity }}
          onClick={() => {
            document.getElementById('silica-showcase')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="hidden lg:flex flex-col items-center gap-2 text-neutral-400 hover:text-white transition-colors cursor-pointer pb-1 group"
          aria-label="Scroll to showcase"
        >
          <span className="text-[11px] tracking-[0.14em] transition-transform duration-300 group-hover:translate-y-0.5">
            Scroll to descend
          </span>
          <div className="relative w-px h-8 bg-white/15 overflow-hidden">
            <div className="absolute inset-0 bg-[#ff073a] scroll-cue-line" />
          </div>
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, 3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="w-3.5 h-3.5 text-[#ff073a]" />
          </motion.div>
        </motion.button>

        <div
          className="w-full sm:w-[276px] flex flex-col gap-3 hero-anim hero-fade"
          style={{ animationDelay: '0.72s' }}
        >
          <GlassActionButton
            material="tinted"
            size="lg"
            icon={<Pickaxe className="w-4 h-4" />}
            pendingLabel="Entering"
            successLabel="Opened"
            resetAfter={1400}
            onAction={() => new Promise<void>((r) => setTimeout(r, 120))}
            sweep={{
              from: 'center',
              colors: ['#3d000e', '#ff073a', '#ff4d6d', '#ffe3e8'],
              change: () => onStartDigging(),
            }}
            className="text-sm font-semibold w-full bg-[#ff073a] text-white"
          >
            Explore Hardware
          </GlassActionButton>

          {onOpenBuilder && (
            <GlassButton
              material="clear"
              size="md"
              tint={0.28}
              onClick={onOpenBuilder}
              className="text-xs font-semibold w-full text-white flex items-center justify-center gap-2"
            >
              <Cpu className="w-3.5 h-3.5 text-[#ff073a]" />
              <span>AI Rig Builder</span>
            </GlassButton>
          )}
        </div>
      </div>
    </section>
  );
}
