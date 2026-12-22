import React, { useRef, useCallback } from 'react';

interface SpotlightTiltProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTilt?: number;
  spotlight?: boolean;
  children: React.ReactNode;
}

/**
 * Zero-re-render pointer-tracked optical glass specular sheen + subtle 3D tilt.
 * Updates CSS custom properties (--mx, --my) and GPU transform directly inside rAF
 * for 120fps silky responsiveness without triggering React renders.
 */
export default function SpotlightTilt({
  maxTilt = 3.2,
  spotlight = true,
  className = '',
  style,
  children,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const commit = useCallback(() => {
    rafRef.current = null;
    const el = ref.current;
    if (!el) return;
    const { rx, ry, mx, my, active } = targetRef.current;
    if (spotlight) {
      el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      el.style.setProperty('--my', `${my.toFixed(1)}%`);
      el.style.setProperty('--spot-op', active ? '1' : '0');
    }
    if (maxTilt > 0) {
      el.style.transform = active
        ? `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -3px, 0)`
        : '';
    }
  }, [maxTilt, spotlight]);

  const schedule = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(commit);
    }
  }, [commit]);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseMove?.(e);
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      targetRef.current = {
        rx: (0.5 - py) * maxTilt * 2,
        ry: (px - 0.5) * maxTilt * 2,
        mx: Math.max(0, Math.min(100, px * 100)),
        my: Math.max(0, Math.min(100, py * 100)),
        active: true,
      };
      schedule();
    },
    [maxTilt, onMouseMove, schedule]
  );

  const handleLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseLeave?.(e);
      targetRef.current = { ...targetRef.current, rx: 0, ry: 0, active: false };
      schedule();
    },
    [onMouseLeave, schedule]
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`spotlight-surface ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
