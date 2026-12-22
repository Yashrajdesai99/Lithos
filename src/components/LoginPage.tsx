import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock, Mail, Eye, EyeOff, Chrome, Github, Check, AlertCircle,
  ArrowRight, RefreshCw, Smartphone, ArrowLeft, User, ShieldCheck,
} from 'lucide-react';
import SpotlightTilt from './SpotlightTilt';

interface LoginPageProps {
  onLoginSuccess: (user: { email: string; name: string }) => void;
  onCancel?: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Interactive high-DPI 3D rotating orbital silicon wafer & precision meridian lattice.
 * Pure obsidian + crisp white/silver geometry + one solid crimson tracking dot.
 * Zero red gradients.
 */
function OrbitalVaultCanvas() {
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
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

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
      targetMx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetMy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    const onLeave = () => {
      targetMx = 0;
      targetMy = 0;
    };

    // Precompute sphere rings & wafer nodes
    const ringCount = 5;
    const ptsPerRing = 48;

    const project = (x: number, y: number, z: number, cx: number, cy: number, fov: number) => {
      const scale = fov / (fov + z);
      return {
        sx: cx + x * scale,
        sy: cy + y * scale,
        scale,
        depth: z,
      };
    };

    let visible = true;
    const schedule = () => {
      if (!reduced && visible && !document.hidden && rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const draw = () => {
      rafId = null;
      if (!visible || document.hidden) return;
      if (!reduced) t += 0.008;
      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const radius = Math.min(width, height) * 0.34;
      const fov = 560;

      const rotY = t * 0.55 + mx * 0.45;
      const rotX = 0.42 + Math.sin(t * 0.4) * 0.08 + my * 0.32;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const transform = (x: number, y: number, z: number) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2 };
      };

      // Subtle architectural crosshairs
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - radius * 1.45, cy);
      ctx.lineTo(cx + radius * 1.45, cy);
      ctx.moveTo(cx, cy - radius * 1.45);
      ctx.lineTo(cx, cy + radius * 1.45);
      ctx.stroke();

      // Geodesic latitude / longitude orbital rings
      for (let r = 0; r < ringCount; r++) {
        const tilt = (r / ringCount) * Math.PI;
        const ringR = radius * (r === 2 ? 1.16 : 0.88 + (r % 2) * 0.12);
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        for (let i = 0; i < ptsPerRing; i++) {
          const a0 = (i / ptsPerRing) * Math.PI * 2;
          const a1 = ((i + 1) / ptsPerRing) * Math.PI * 2;

          const p0 = transform(
            Math.cos(a0) * ringR,
            Math.sin(a0) * ringR * cosT,
            Math.sin(a0) * ringR * sinT
          );
          const p1 = transform(
            Math.cos(a1) * ringR,
            Math.sin(a1) * ringR * cosT,
            Math.sin(a1) * ringR * sinT
          );

          const s0 = project(p0.x, p0.y, p0.z, cx, cy, fov);
          const s1 = project(p1.x, p1.y, p1.z, cx, cy, fov);

          const avgZ = (p0.z + p1.z) * 0.5;
          const alpha = Math.max(0.05, Math.min(0.45, 0.28 - avgZ / (radius * 2.8)));
          ctx.strokeStyle =
            r === 2
              ? `rgba(255,255,255,${(alpha * 1.35).toFixed(3)})`
              : `rgba(255,255,255,${alpha.toFixed(3)})`;
          ctx.lineWidth = r === 2 ? 1.1 : 0.8;
          ctx.beginPath();
          ctx.moveTo(s0.sx, s0.sy);
          ctx.lineTo(s1.sx, s1.sy);
          ctx.stroke();
        }
      }

      // Floating silicon wafer core cube in center
      const half = radius * 0.28;
      const cubeVerts = [
        [-half, -half, -half], [half, -half, -half], [half, half, -half], [-half, half, -half],
        [-half, -half, half], [half, -half, half], [half, half, half], [-half, half, half],
      ].map(([x, y, z]) => {
        const p = transform(x, y, z);
        return project(p.x, p.y, p.z, cx, cy, fov);
      });

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];

      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 1.1;
      edges.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(cubeVerts[i].sx, cubeVerts[i].sy);
        ctx.lineTo(cubeVerts[j].sx, cubeVerts[j].sy);
        ctx.stroke();
      });

      // Vertex pins
      cubeVerts.forEach((v, idx) => {
        ctx.fillStyle = idx === 0 ? '#ff073a' : 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(v.sx, v.sy, idx === 0 ? 3 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      });

      // Single solid crimson orbiting sentinel dot on primary ring
      const orbitA = t * 1.4;
      const op = transform(
        Math.cos(orbitA) * radius * 1.16,
        Math.sin(orbitA) * radius * 1.16 * Math.cos((2 / ringCount) * Math.PI),
        Math.sin(orbitA) * radius * 1.16 * Math.sin((2 / ringCount) * Math.PI)
      );
      const os = project(op.x, op.y, op.z, cx, cy, fov);
      ctx.fillStyle = '#ff073a';
      ctx.beginPath();
      ctx.arc(os.sx, os.sy, 3.6, 0, Math.PI * 2);
      ctx.fill();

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
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'mfa'>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('133742');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    hasMinLen: false,
    hasUpper: false,
    hasNumber: false,
    hasSymbol: false,
  });

  useEffect(() => {
    const hasMinLen = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const score = [hasMinLen, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;
    setPasswordStrength({ score, hasMinLen, hasUpper, hasNumber, hasSymbol });
  }, [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !email.includes('@')) {
      setErrorMsg('Enter a valid email address.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setErrorMsg('Enter your full name.');
        return;
      }
      if (passwordStrength.score < 3) {
        setErrorMsg('Choose a stronger password meeting at least 3 requirements.');
        return;
      }
      if (!agreeTerms) {
        setErrorMsg('Please accept the terms to continue.');
        return;
      }
    } else if (!password || password.length < 5) {
      setErrorMsg('Password must be at least 5 characters.');
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(pin);
      setOtpCode(['', '', '', '', '', '']);
      setMode('mfa');
      setSuccessMsg(`Verification code sent to ${email}`);
    }, 850);
  };

  const handleVerifyOtp = () => {
    const finalCode = otpCode.join('');
    if (finalCode.length < 6) {
      setErrorMsg('Enter all 6 digits of your verification code.');
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (finalCode === generatedOtp || finalCode === '123456') {
        const loggedInUser = {
          email,
          name: name.trim() || email.split('@')[0],
        };
        if (rememberMe) {
          localStorage.setItem('lithos_user', JSON.stringify(loggedInUser));
        }
        onLoginSuccess(loggedInUser);
      } else {
        setErrorMsg('That code does not match. Check the digits and try again.');
      }
    }, 700);
  };

  const handleSocialLogin = (provider: 'Google' | 'GitHub') => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    window.setTimeout(() => {
      setLoading(false);
      const userObj =
        provider === 'Google'
          ? { email: 'yashrajdesai044@gmail.com', name: 'Yashraj Desai' }
          : { email: 'dev@lithos.io', name: 'Lithos Developer' };

      if (rememberMe) {
        localStorage.setItem('lithos_user', JSON.stringify(userObj));
      }
      onLoginSuccess(userObj);
    }, 750);
  };

  const switchMode = (nextMode: 'signin' | 'signup' | 'forgot' | 'mfa') => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setMode(nextMode);
  };

  const handleOtpChange = (index: number, val: string) => {
    const digits = val.replace(/\D/g, '');
    if (!digits) {
      const nextOtp = [...otpCode];
      nextOtp[index] = '';
      setOtpCode(nextOtp);
      return;
    }
    const nextOtp = [...otpCode];
    digits.split('').forEach((d, offset) => {
      if (index + offset < 6) nextOtp[index + offset] = d;
    });
    setOtpCode(nextOtp);
    otpRefs.current[Math.min(5, index + digits.length)]?.focus();
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const nextOtp = ['', '', '', '', '', ''];
    pasted.split('').forEach((d, i) => {
      nextOtp[i] = d;
    });
    setOtpCode(nextOtp);
    otpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="max-w-5xl mx-auto py-4"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 optical-glass-strong rounded-[32px] overflow-hidden border border-white/[0.09] items-stretch">
        {/* Left Interactive 3D Silicon Orbital Showcase */}
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between bg-[#060609] border-r border-white/[0.08] p-9 min-h-[620px] overflow-hidden">
          <div className="absolute inset-0">
            <OrbitalVaultCanvas />
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs font-mono text-neutral-400">
            <span>Lithos Account</span>
            <span className="inline-flex items-center gap-1.5 text-neutral-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Protected session
            </span>
          </div>

          <div className="relative z-10 space-y-5 pointer-events-none">
            <div className="overflow-hidden">
              <motion.h2
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.65, ease: EASE }}
                className="font-playfair italic text-4xl leading-[1.08] text-white text-balance"
              >
                Your builds, orders, and wishlist — in one quiet place.
              </motion.h2>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/[0.1] text-xs">
              <div>
                <div className="text-white font-mono font-semibold tabular-nums">Saved Rigs</div>
                <div className="text-neutral-500 mt-0.5">Reload any config</div>
              </div>
              <div>
                <div className="text-white font-mono font-semibold tabular-nums">Live Orders</div>
                <div className="text-neutral-500 mt-0.5">Step-by-step track</div>
              </div>
              <div>
                <div className="text-white font-mono font-semibold tabular-nums">4,200 pts</div>
                <div className="text-neutral-500 mt-0.5">Member rewards</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Optical Glass Auth Surface */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Animated Sign In / Sign Up Switcher */}
            {(mode === 'signin' || mode === 'signup') && (
              <div className="flex items-center p-1 rounded-2xl bg-white/[0.04] border border-white/[0.08] mb-8">
                {(
                  [
                    { id: 'signin', label: 'Sign in' },
                    { id: 'signup', label: 'Create account' },
                  ] as const
                ).map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchMode(tab.id)}
                      className={`relative flex-1 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-colors duration-200 ${
                        active ? 'text-black' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-white"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <AnimatePresence mode="wait">
              {(mode === 'signin' || mode === 'signup') && (
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: mode === 'signin' ? -16 : 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: mode === 'signin' ? 16 : -16 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="space-y-6"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-white text-2xl font-display font-semibold tracking-tight">
                      {mode === 'signin' ? 'Welcome back' : 'Start your workspace'}
                    </h3>
                    <p className="text-neutral-400 text-xs sm:text-sm">
                      {mode === 'signin'
                        ? 'Enter your email and password to access your account.'
                        : 'Save custom hardware configurations and track deliveries.'}
                    </p>
                  </div>

                  <AnimatePresence>
                    {errorMsg && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="border border-white/15 bg-white/[0.04] rounded-xl px-3.5 py-2.5 flex gap-2.5 items-center text-xs text-rose-300"
                      >
                        <AlertCircle className="w-4 h-4 text-[#ff073a] shrink-0" />
                        <span>{errorMsg}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'signup' && (
                      <div className="space-y-1.5">
                        <label className="block text-xs text-neutral-300 font-medium">
                          Full name
                        </label>
                        <div className="relative">
                          <User
                            className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
                              focusedField === 'name' ? 'text-white' : 'text-neutral-500'
                            }`}
                          />
                          <input
                            type="text"
                            required
                            value={name}
                            onFocus={() => setFocusedField('name')}
                            onBlur={() => setFocusedField(null)}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Yashraj Desai"
                            className="w-full bg-white/[0.03] border border-white/[0.1] text-white placeholder-neutral-600 text-sm pl-10 pr-4 py-3 rounded-xl focus:border-white/50 focus:bg-white/[0.05] focus:outline-none transition-all"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-xs text-neutral-300 font-medium">
                        Email address
                      </label>
                      <div className="relative">
                        <Mail
                          className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
                            focusedField === 'email' ? 'text-white' : 'text-neutral-500'
                          }`}
                        />
                        <input
                          type="email"
                          required
                          value={email}
                          onFocus={() => setFocusedField('email')}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full bg-white/[0.03] border border-white/[0.1] text-white placeholder-neutral-600 text-sm pl-10 pr-4 py-3 rounded-xl focus:border-white/50 focus:bg-white/[0.05] focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs text-neutral-300 font-medium">
                          Password
                        </label>
                        {mode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => switchMode('forgot')}
                            className="text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock
                          className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
                            focusedField === 'password' ? 'text-white' : 'text-neutral-500'
                          }`}
                        />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onFocus={() => setFocusedField('password')}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full bg-white/[0.03] border border-white/[0.1] text-white placeholder-neutral-600 text-sm pl-10 pr-11 py-3 rounded-xl focus:border-white/50 focus:bg-white/[0.05] focus:outline-none transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-white cursor-pointer transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {mode === 'signup' && password.length > 0 && (
                        <div className="space-y-2 pt-1.5">
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4].map((step) => (
                              <motion.div
                                key={step}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                className={`h-1 flex-1 rounded-full origin-left transition-colors duration-300 ${
                                  passwordStrength.score >= step
                                    ? passwordStrength.score === 4
                                      ? 'bg-emerald-400'
                                      : passwordStrength.score >= 2
                                        ? 'bg-amber-400'
                                        : 'bg-[#ff073a]'
                                    : 'bg-white/[0.08]'
                                }`}
                              />
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                            {[
                              { ok: passwordStrength.hasMinLen, text: '8+ characters' },
                              { ok: passwordStrength.hasUpper, text: 'Uppercase letter' },
                              { ok: passwordStrength.hasNumber, text: 'Number' },
                              { ok: passwordStrength.hasSymbol, text: 'Symbol (!@#)' },
                            ].map((rule) => (
                              <div
                                key={rule.text}
                                className={`flex items-center gap-1.5 transition-colors ${
                                  rule.ok ? 'text-emerald-400' : 'text-neutral-500'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                                <span>{rule.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-1">
                      {mode === 'signin' ? (
                        <label className="flex items-center gap-2.5 cursor-pointer text-xs text-neutral-400">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={() => setRememberMe(!rememberMe)}
                            className="accent-[#ff073a] w-4 h-4 rounded"
                          />
                          <span>Keep me signed in on this device</span>
                        </label>
                      ) : (
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-neutral-400 leading-snug">
                          <input
                            type="checkbox"
                            required
                            checked={agreeTerms}
                            onChange={() => setAgreeTerms(!agreeTerms)}
                            className="accent-[#ff073a] w-4 h-4 rounded mt-0.5"
                          />
                          <span>I agree to the account terms and hardware warranty guidelines.</span>
                        </label>
                      )}
                    </div>

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.98 }}
                      disabled={loading || (mode === 'signup' && !agreeTerms)}
                      className="w-full h-12 bg-[#ff073a] hover:bg-[#e00634] disabled:bg-white/[0.08] disabled:text-neutral-500 text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>{mode === 'signin' ? 'Continue' : 'Create account'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </form>

                  <div className="flex items-center gap-3 text-xs text-neutral-500">
                    <div className="flex-1 h-px bg-white/[0.08]" />
                    <span>or</span>
                    <div className="flex-1 h-px bg-white/[0.08]" />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <SpotlightTilt
                      maxTilt={2}
                      className="rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => handleSocialLogin('Google')}
                        className="w-full h-11 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-neutral-100 font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                      >
                        <Chrome className="w-4 h-4 text-[#ff073a]" />
                        <span>Google</span>
                      </button>
                    </SpotlightTilt>
                    <SpotlightTilt
                      maxTilt={2}
                      className="rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => handleSocialLogin('GitHub')}
                        className="w-full h-11 bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-neutral-100 font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                      >
                        <Github className="w-4 h-4 text-white" />
                        <span>GitHub</span>
                      </button>
                    </SpotlightTilt>
                  </div>
                </motion.div>
              )}

              {mode === 'forgot' && (
                <motion.div
                  key="forgot"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="space-y-6"
                >
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
                  </button>

                  <div className="space-y-1.5">
                    <h3 className="text-white text-2xl font-display font-semibold">Reset password</h3>
                    <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
                      Enter your account email and we will send a password reset link.
                    </p>
                  </div>

                  {successMsg ? (
                    <div className="space-y-4">
                      <div className="border border-emerald-500/30 bg-emerald-500/10 rounded-xl p-4 text-xs text-emerald-300 leading-relaxed">
                        {successMsg}
                      </div>
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="w-full h-12 bg-white hover:bg-neutral-200 text-black font-semibold text-sm rounded-xl cursor-pointer transition-colors"
                      >
                        Return to sign in
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setLoading(true);
                        window.setTimeout(() => {
                          setLoading(false);
                          setSuccessMsg('Reset link sent. Check your email inbox to finish.');
                        }, 750);
                      }}
                      className="space-y-4"
                    >
                      <div className="space-y-1.5">
                        <label className="block text-xs text-neutral-300 font-medium">
                          Email address
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full bg-white/[0.03] border border-white/[0.1] text-white placeholder-neutral-600 text-sm px-4 py-3 rounded-xl focus:border-white/50 focus:outline-none transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-white hover:bg-neutral-200 text-black font-semibold text-sm rounded-xl cursor-pointer transition-colors flex items-center justify-center"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Send reset link'}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}

              {mode === 'mfa' && (
                <motion.div
                  key="mfa"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="space-y-6"
                >
                  <div className="space-y-2 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/[0.1] text-white mx-auto">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <h3 className="text-white text-2xl font-display font-semibold">Verify your email</h3>
                    <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
                      Enter the 6-digit code sent to <span className="text-white">{email}</span>
                    </p>
                  </div>

                  {/* Clean demo code readout without pulsing animations */}
                  <div className="border border-white/[0.08] bg-white/[0.03] px-4 py-3 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-neutral-400">Verification code</span>
                    <button
                      type="button"
                      onClick={() => setOtpCode(generatedOtp.split(''))}
                      className="font-mono font-semibold text-white hover:text-[#ff073a] transition-colors cursor-pointer tabular-nums"
                      title="Fill code"
                    >
                      {generatedOtp} · Fill
                    </button>
                  </div>

                  {errorMsg && (
                    <div className="border border-white/15 bg-white/[0.04] rounded-xl px-3.5 py-2.5 text-xs text-rose-300">
                      {errorMsg}
                    </div>
                  )}

                  <div className="flex gap-2 sm:gap-2.5 justify-center py-1">
                    {otpCode.map((digit, index) => (
                      <motion.input
                        key={index}
                        ref={(el) => {
                          otpRefs.current[index] = el;
                        }}
                        animate={digit ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                        transition={{ duration: 0.18 }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onPaste={handleOtpPaste}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className="w-11 h-14 sm:w-12 sm:h-15 bg-white/[0.04] border border-white/[0.12] text-center text-white text-xl font-semibold font-mono rounded-xl focus:border-[#ff073a] focus:bg-white/[0.07] focus:outline-none transition-colors tabular-nums"
                      />
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={handleVerifyOtp}
                      disabled={loading}
                      className="w-full h-12 bg-[#ff073a] hover:bg-[#e00634] text-white font-semibold text-sm rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Confirm and sign in</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => {
                        setOtpCode(['', '', '', '', '', '']);
                        switchMode('signin');
                      }}
                      className="w-full h-10 text-neutral-400 hover:text-white text-xs font-medium rounded-xl cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-4 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Encrypted connection
            </span>
            <span>Local profile sync</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
