import React, { useEffect, useRef, useState } from 'react';
import { Pickaxe } from 'lucide-react';
import SideRays from './SideRays';

// Exact image URLs provided
const BG_IMAGE_1 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85';
const BG_IMAGE_2 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_201152_bba90a12-bf12-459f-91f0-51f237dbaf3b.png&w=1280&q=85';

const SPOTLIGHT_R = 260;

interface RevealLayerProps {
  image: string;
  cursorX: number;
  cursorY: number;
}

function RevealLayer({ image, cursorX, cursorY }: RevealLayerProps) {
  // If cursor is off-screen initially, do not render mask
  if (cursorX === -999 || cursorY === -999) {
    return null;
  }

  const maskStyle: React.CSSProperties = {
    maskImage: `radial-gradient(circle ${SPOTLIGHT_R}px at ${cursorX}px ${cursorY}px, black 0%, black 40%, rgba(0,0,0,0.75) 60%, rgba(0,0,0,0.4) 75%, rgba(0,0,0,0.12) 88%, transparent 100%)`,
    WebkitMaskImage: `radial-gradient(circle ${SPOTLIGHT_R}px at ${cursorX}px ${cursorY}px, black 0%, black 40%, rgba(0,0,0,0.75) 60%, rgba(0,0,0,0.4) 75%, rgba(0,0,0,0.12) 88%, transparent 100%)`,
    maskSize: '100% 100%',
    WebkitMaskSize: '100% 100%',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat'
  };

  return (
    <div className="absolute inset-0 z-30 pointer-events-none">
      <div
        className="absolute inset-0 bg-center bg-cover bg-no-repeat pointer-events-none transition-opacity duration-300"
        style={{
          backgroundImage: `url(${image})`,
          ...maskStyle
        }}
      />
    </div>
  );
}

interface LithosHeroProps {
  onStartDigging: () => void;
  onExploreTech: () => void;
}

export default function LithosHero({ onStartDigging, onExploreTech }: LithosHeroProps) {
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });

  const mouseRef = useRef({ x: -999, y: -999 });
  const smoothRef = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);

  // Initialize mouse listener and smoothed animation loop
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };

      // Set initial smooth values immediately so there's no jump from -999
      if (smoothRef.current.x === -999) {
        smoothRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -999, y: -999 };
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    const updateSmoothPosition = () => {
      const mouse = mouseRef.current;
      const smooth = smoothRef.current;

      if (mouse.x !== -999 && mouse.y !== -999) {
        if (smooth.x === -999) {
          smooth.x = mouse.x;
          smooth.y = mouse.y;
          setCursorPos({ x: smooth.x, y: smooth.y });
        } else {
          const dx = mouse.x - smooth.x;
          const dy = mouse.y - smooth.y;
          // If the distance is extremely small, snap to target
          if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
            if (smooth.x !== mouse.x || smooth.y !== mouse.y) {
              smooth.x = mouse.x;
              smooth.y = mouse.y;
              setCursorPos({ x: smooth.x, y: smooth.y });
            }
          } else {
            smooth.x += dx * 0.12; // highly fluid and responsive lerping
            smooth.y += dy * 0.12;
            setCursorPos({ x: smooth.x, y: smooth.y });
          }
        }
      } else {
        if (smooth.x !== -999 || smooth.y !== -999) {
          smooth.x = -999;
          smooth.y = -999;
          setCursorPos({ x: -999, y: -999 });
        }
      }

      rafRef.current = requestAnimationFrame(updateSmoothPosition);
    };

    rafRef.current = requestAnimationFrame(updateSmoothPosition);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden h-screen bg-black"
      style={{ height: '100dvh' }}
    >
      {/* Base Image (z-10) with Slow Ken Burns zoom-out */}
      <div
        className="absolute inset-0 bg-center bg-cover bg-no-repeat z-10 hero-zoom"
        style={{ backgroundImage: `url(${BG_IMAGE_1})` }}
      />

      {/* SideRays Background Effect (z-20) */}
      <div className="absolute inset-0 z-20 opacity-30 pointer-events-none">
        <SideRays
          speed={1.5}
          rayColor1="#ff073a"
          rayColor2="#6366f1"
          intensity={1.2}
          spread={1.5}
          origin="top-right"
          tilt={0}
          opacity={0.8}
        />
      </div>

      {/* Reveal Layer (z-30) */}
      <RevealLayer
        image={BG_IMAGE_2}
        cursorX={cursorPos.x}
        cursorY={cursorPos.y}
      />

      {/* Heading (z-50) */}
      <div className="absolute top-[14%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none z-50">
        <h1 className="text-white leading-[0.95]">
          <span
            className="block font-playfair italic font-normal text-5xl sm:text-7xl md:text-8xl hero-anim hero-reveal"
            style={{ letterSpacing: '-0.05em', animationDelay: '0.25s' }}
          >
            Layers hold
          </span>
          <span
            className="block font-normal text-5xl sm:text-7xl md:text-8xl -mt-1 hero-anim hero-reveal"
            style={{ letterSpacing: '-0.08em', animationDelay: '0.42s' }}
          >
            tales of time
          </span>
        </h1>
      </div>

      {/* Bottom-left Paragraph (z-50) */}
      <div
        className="hidden sm:block absolute bottom-14 left-10 md:left-14 max-w-[260px] z-50 hero-anim hero-fade"
        style={{ animationDelay: '0.7s' }}
      >
        <p className="text-sm text-white/80 leading-relaxed">
          Every layer of sediment records a chapter of our planet, from ancient
          seabeds to drifting ash, layered across millions of years beneath us.
        </p>
      </div>

      {/* Bottom-right Block (z-50) */}
      <div
        className="absolute bottom-10 sm:bottom-24 left-5 right-5 sm:left-auto sm:right-10 md:right-14 max-w-full sm:max-w-[260px] flex flex-col items-start gap-4 sm:gap-5 z-50 hero-anim hero-fade"
        style={{ animationDelay: '0.85s' }}
      >
        <div className="flex flex-col gap-2 w-full">
          <button
            onClick={onStartDigging}
            className="bg-[#ff073a] hover:bg-[#cc002e] text-white text-sm font-medium px-7 py-3 rounded-full transition-all hover:scale-[1.03] active:scale-95 hover:shadow-lg hover:shadow-[#ff073a]/30 cursor-pointer flex items-center justify-center gap-2 text-center w-full"
          >
            <Pickaxe className="w-4 h-4" />
            <span>Start Digging</span>
          </button>
        </div>
      </div>
    </section>
  );
}
