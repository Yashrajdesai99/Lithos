import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Sparkles, ShieldCheck, AlertTriangle, RefreshCw, ShoppingCart,
  Check, Gamepad2, Terminal, Cpu, Film, Radio, Briefcase, Gauge, Zap, Copy,
} from 'lucide-react';
import { Product } from '../types';
import { products } from '../data/products';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from '../utils/imageOptimizer';
import { GlassActionButton, GlassButton, GlassCounter } from './liquid-glass';
import { RangeSlider } from './liquid-glass/controls/RangeSlider';

interface AIPCBuilderProps {
  onAddToBuild: (buildComponents: Record<string, Product>, purpose?: string) => void;
  onAddToCart: (product: Product) => void;
  onShowNotification?: (message: string, type?: 'info' | 'success' | 'warning') => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

const BUDGET_PRESETS = [
  { label: '₹75K', tier: 'Entry', value: 75000 },
  { label: '₹1.5L', tier: 'Balanced', value: 150000 },
  { label: '₹2.5L', tier: 'Creator', value: 250000 },
  { label: '₹3.5L', tier: 'Flagship', value: 350000 },
];

const PURPOSES = [
  { value: 'Gaming', label: 'Gaming', desc: 'High framerate & 1% lows', icon: Gamepad2, laneDensity: 1.0 },
  { value: 'Programming', label: 'Programming', desc: 'Fast compiles, VMs & Docker', icon: Terminal, laneDensity: 0.78 },
  { value: 'AI Development', label: 'AI & ML', desc: 'Tensor cores & high VRAM', icon: Cpu, laneDensity: 1.15 },
  { value: 'Video Editing', label: 'Video & VFX', desc: 'Multi-core render & scratch NVMe', icon: Film, laneDensity: 0.95 },
  { value: 'Streaming', label: 'Streaming', desc: 'Hardware encoding & multitasking', icon: Radio, laneDensity: 0.85 },
  { value: 'Office', label: 'Office & Study', desc: 'Quiet, efficient daily speed', icon: Briefcase, laneDensity: 0.55 },
];

const DIAGNOSTIC_STAGES = [
  { title: 'Parsing budget ratios', detail: 'Allocating margin across compute, graphics, and thermal headroom' },
  { title: 'Verifying socket geometry', detail: 'Aligning LGA1700 / LGA1851 / AM5 pins with VRM phase layout' },
  { title: 'Balancing PCIe lanes', detail: 'Mapping direct GPU x16 channels, Gen4/Gen5 NVMe, and DDR5 speed' },
  { title: 'Checking power delivery', detail: 'Sizing peak TDP load against 80+ Gold PSU transient margins' },
];

/**
 * Interactive high-DPI 3D isometric multi-layer silicon stack.
 * Physically tilts toward the cursor, scales extruded die core towers with the budget
 * slider, sends solid crimson/white signal packets along 3D PCB traces, and sweeps a
 * crisp laser plane during build analysis. Zero red gradients.
 */
function SiliconBlueprintCanvas({
  budget,
  purpose,
  scanning,
}: {
  budget: number;
  purpose: string;
  scanning: boolean;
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

    let visible = true;
    const schedule = () => {
      if (!reduced && visible && !document.hidden && rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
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

    const tierRatio = Math.max(0, Math.min(1, (budget - 40000) / 310000));
    const purposeMeta = PURPOSES.find((p) => p.value === purpose);
    const speedMult = (scanning ? 2.6 : 0.85 + tierRatio * 1.1) * (purposeMeta?.laneDensity ?? 1);

    const draw = () => {
      rafId = null;
      if (!visible || document.hidden) return;
      if (!reduced) t += 0.01 * speedMult;
      mx += (targetMx - mx) * 0.07;
      my += (targetMy - my) * 0.07;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.52;
      const unit = Math.min(width, height) * 0.0032;

      // Dynamic 3D rotation angles (isometric base + gentle drift + mouse tilt)
      const yaw = 0.78 + Math.sin(t * 0.35) * 0.09 + mx * 0.32;
      const pitch = 0.62 + my * 0.16;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const fov = 620;

      const proj = (x: number, y: number, z: number) => {
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY;
        const ry = y * cosP - rz * sinP;
        const fz = y * sinP + rz * cosP;
        const s = fov / (fov + fz);
        return { x: cx + rx * s * unit * 1.35, y: cy + ry * s * unit * 1.35, z: fz };
      };

      const drawBox = (
        bx: number,
        by: number,
        bz: number,
        bw: number,
        bh: number,
        bd: number,
        stroke: string,
        fillTop: string,
        fillSide: string,
        lw = 1
      ) => {
        const hw = bw / 2;
        const hd = bd / 2;
        const v = [
          proj(bx - hw, by, bz - hd),
          proj(bx + hw, by, bz - hd),
          proj(bx + hw, by, bz + hd),
          proj(bx - hw, by, bz + hd),
          proj(bx - hw, by - bh, bz - hd),
          proj(bx + hw, by - bh, bz - hd),
          proj(bx + hw, by - bh, bz + hd),
          proj(bx - hw, by - bh, bz + hd),
        ];

        const poly = (pts: typeof v, fill?: string, s?: string) => {
          ctx.beginPath();
          pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath();
          if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
          }
          if (s) {
            ctx.strokeStyle = s;
            ctx.lineWidth = lw;
            ctx.stroke();
          }
        };

        // Visible side faces
        poly([v[0], v[1], v[5], v[4]], fillSide, stroke);
        poly([v[1], v[2], v[6], v[5]], fillSide, stroke);
        poly([v[2], v[3], v[7], v[6]], fillSide, stroke);
        poly([v[3], v[0], v[4], v[7]], fillSide, stroke);
        // Top cap
        poly([v[4], v[5], v[6], v[7]], fillTop, stroke);
        return v;
      };

      // Subtle floor reference grid
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      for (let g = -160; g <= 160; g += 40) {
        const a = proj(g, 38, -160);
        const b = proj(g, 38, 160);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = proj(-160, 38, g);
        const d = proj(160, 38, g);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }

      // Layer 1: Mainboard Substrate Plate
      drawBox(0, 34, 0, 210, 8, 170, 'rgba(255,255,255,0.22)', 'rgba(18,18,24,0.92)', 'rgba(8,8,12,0.95)', 1);

      // Hardware Modules positioned on substrate
      const modules = [
        {
          label: 'GPU',
          x: -66,
          z: 42,
          w: 66,
          d: 26,
          h: 20 + tierRatio * 14,
          accent: purpose === 'Gaming' || purpose === 'AI Development',
        },
        {
          label: 'DDR5',
          x: 68,
          z: -12,
          w: 18,
          d: 72,
          h: 16 + tierRatio * 10,
          accent: purpose === 'Programming',
        },
        {
          label: 'NVMe',
          x: -66,
          z: -48,
          w: 54,
          d: 20,
          h: 9,
          accent: purpose === 'Video Editing',
        },
        {
          label: 'VRM',
          x: 0,
          z: -62,
          w: 76,
          d: 18,
          h: 14 + tierRatio * 6,
          accent: tierRatio > 0.6,
        },
        {
          label: 'PSU',
          x: 66,
          z: 56,
          w: 44,
          d: 32,
          h: 18,
          accent: false,
        },
      ];

      // Draw orthogonal 3D PCB bus traces from central CPU socket to each module + data pulses
      modules.forEach((m, idx) => {
        const start = proj(0, 26, 0);
        const mid = proj(m.x, 26, 0);
        const end = proj(m.x, 26, m.z);

        ctx.strokeStyle = m.accent ? 'rgba(255,7,58,0.65)' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = m.accent ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(mid.x, mid.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();

        // Electrical packet travelling along 3D trace
        const seg = (t * 0.65 + idx * 0.19) % 1;
        const px = seg < 0.5 ? m.x * (seg * 2) : m.x;
        const pz = seg < 0.5 ? 0 : m.z * ((seg - 0.5) * 2);
        const pp = proj(px, 25, pz);
        ctx.fillStyle = m.accent || scanning ? '#ff073a' : '#ffffff';
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, m.accent || scanning ? 2.6 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      });

      // Extruded 3D Hardware Module Blocks
      modules.forEach((m) => {
        const topFill = m.accent ? 'rgba(255,7,58,0.24)' : 'rgba(255,255,255,0.08)';
        const stroke = m.accent ? 'rgba(255,7,58,0.9)' : 'rgba(255,255,255,0.34)';
        drawBox(m.x, 26, m.z, m.w, m.h, m.d, stroke, topFill, 'rgba(12,12,16,0.92)', m.accent ? 1.2 : 0.9);

        const labelPos = proj(m.x, 26 - m.h - 10, m.z);
        ctx.fillStyle = m.accent ? '#ffffff' : 'rgba(255,255,255,0.65)';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.label, labelPos.x, labelPos.y);
      });

      // Layer 2: Central Floating Silicon CPU Die Tower (scales height & core matrix with Budget!)
      const floatY = Math.sin(t * 1.4) * 5;
      const coreGrid = tierRatio > 0.72 ? 4 : tierRatio > 0.35 ? 3 : 2;
      const dieH = 12 + tierRatio * 18;
      drawBox(
        0,
        24 + floatY * 0.4,
        0,
        66,
        dieH,
        66,
        scanning ? '#ff073a' : 'rgba(255,255,255,0.62)',
        'rgba(255,255,255,0.1)',
        'rgba(10,10,14,0.95)',
        1.25
      );

      // Core sub-dies on top face of CPU package
      const dieTopY = 24 + floatY * 0.4 - dieH;
      const span = 48;
      const step = span / coreGrid;
      for (let r = 0; r < coreGrid; r++) {
        for (let c = 0; c < coreGrid; c++) {
          const cx0 = -span / 2 + c * step + step / 2;
          const cz0 = -span / 2 + r * step + step / 2;
          const pulse = (Math.sin(t * 2.8 + r * 0.9 + c * 1.2) + 1) * 0.5;
          const activeCore = scanning && (r + c) % 2 === 0;
          drawBox(
            cx0,
            dieTopY,
            cz0,
            step * 0.72,
            2 + pulse * 5,
            step * 0.72,
            activeCore ? '#ff073a' : 'rgba(255,255,255,0.45)',
            activeCore ? '#ff073a' : `rgba(255,255,255,${(0.18 + pulse * 0.4).toFixed(2)})`,
            'rgba(255,255,255,0.08)',
            0.7
          );
        }
      }

      // Layer 3: Hovering Translucent Glass Heatspreader Lid
      const lidY = dieTopY - 26 + floatY;
      drawBox(
        0,
        lidY,
        0,
        74,
        2,
        74,
        scanning ? 'rgba(255,7,58,0.85)' : 'rgba(255,255,255,0.38)',
        'rgba(255,255,255,0.04)',
        'rgba(255,255,255,0.04)',
        0.9
      );

      // Sweeping solid white horizontal scan laser plane during generation
      if (scanning) {
        const scanZ = ((t * 110) % 200) - 100;
        const a = proj(-118, 8, scanZ);
        const b = proj(118, 8, scanZ);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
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
  }, [budget, purpose, scanning]);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}

export default function AIPCBuilder({
  onAddToBuild,
  onAddToCart,
  onShowNotification,
}: AIPCBuilderProps) {
  const [budget, setBudget] = useState<number>(150000);
  const [purpose, setPurpose] = useState<string>('Gaming');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingDiagnosticStep, setLoadingDiagnosticStep] = useState<number>(0);
  const [recommendedBuild, setRecommendedBuild] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addedItemId, setAddedItemId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const prefersReduced = Boolean(useReducedMotion());

  const getProductById = (id: string): Product | undefined => products.find((p) => p.id === id);

  const generateLocalFallback = (targetBudget: number, userPurpose: string) => {
    let cpu = products.find((p) => p.id === 'cpu-intel-i5-14400');
    let gpu = products.find((p) => p.id === 'gpu-nvidia-rtx-4070-super');
    let motherboard = products.find((p) => p.id === 'mb-asus-z790-wifi');
    let ram = products.find((p) => p.id === 'ram-corsair-ddr5-32');
    let storage = products.find((p) => p.id === 'ssd-samsung-990pro-2tb');
    let psu = products.find((p) => p.id === 'psu-corsair-rm850x');
    let cabinet = products.find((p) => p.id === 'cab-lian-li-o11d');
    let cooler = products.find((p) => p.id === 'cool-nzxt-kraken-360');

    if (targetBudget >= 250000) {
      cpu = products.find((p) => p.id === 'cpu-intel-i9-14900k');
      gpu = products.find((p) => p.id === 'gpu-nvidia-rtx-4090');
      ram = products.find((p) => p.id === 'ram-gskill-trident-ddr5');
      psu = products.find((p) => p.id === 'psu-seasonic-1200w');
    } else if (targetBudget >= 165000) {
      cpu = products.find((p) => p.id === 'cpu-intel-i7-14700k');
      gpu = products.find((p) => p.id === 'gpu-nvidia-rtx-4080-super');
    } else if (targetBudget < 115000) {
      cpu = products.find((p) => p.id === 'cpu-intel-i5-14400');
      motherboard = products.find((p) => p.id === 'mb-asus-b760-f');
      gpu = products.find((p) => p.id === 'gpu-nvidia-rtx-4060ti');
      ram = products.find((p) => p.id === 'ram-corsair-ddr5-32');
      storage = products.find((p) => p.id === 'ssd-wd-black-sn850x');
      psu = products.find((p) => p.id === 'psu-evga-750gt');
      cabinet = products.find((p) => p.id === 'cab-corsair-4000d');
      cooler = products.find((p) => p.id === 'cool-thermalright-peerless');
    }

    const total = [cpu, gpu, motherboard, ram, storage, psu, cabinet, cooler].reduce(
      (acc, curr) => acc + (curr?.price || 0),
      0
    );

    return {
      cpuId: cpu?.id,
      gpuId: gpu?.id,
      ramId: ram?.id,
      motherboardId: motherboard?.id,
      storageId: storage?.id,
      cabinetId: cabinet?.id,
      psuId: psu?.id,
      coolerId: cooler?.id,
      rationale: `Balanced ${userPurpose} configuration pairing the ${cpu?.name} (LGA1700) and ${motherboard?.name} with the ${gpu?.name}. Verified for socket geometry, DDR5 memory bandwidth, cooling headroom, and PSU load margins.`,
      estimatedTotalPrice: total,
    };
  };

  const handleGenerateBuild = async () => {
    setLoading(true);
    setLoadingDiagnosticStep(0);
    setError(null);
    setRecommendedBuild(null);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step < 4) setLoadingDiagnosticStep(step);
      else clearInterval(interval);
    }, 420);

    try {
      const res = await fetch('/api/pc-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget, purpose }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to generate AI build.');
      setRecommendedBuild(data);
      onShowNotification?.('AI custom build generated', 'success');
    } catch (err: any) {
      const message = err?.message || 'Unable to reach AI build engine.';
      setError(`${message} Showing a compatible local build profile instead.`);
      onShowNotification?.(message, 'warning');
      setRecommendedBuild(generateLocalFallback(budget, purpose));
    } finally {
      clearInterval(interval);
      setLoadingDiagnosticStep(3);
      setLoading(false);
    }
  };

  const checkCompatibility = (build: Record<string, Product>) => {
    const issues: { type: 'error' | 'warning'; message: string }[] = [];
    const { cpu, motherboard: mb, ram, psu, gpu } = build;

    if (cpu && mb) {
      const cpuSocket = cpu.specifications['Socket'];
      const mbSocket = mb.specifications['Socket'];
      if (cpuSocket && mbSocket && cpuSocket !== mbSocket) {
        issues.push({
          type: 'error',
          message: `Incompatible socket: CPU uses ${cpuSocket} while motherboard requires ${mbSocket}.`,
        });
      }
    }
    if (mb && ram) {
      const mbRamType = mb.specifications['Max RAM Support']?.toString().includes('DDR5') ? 'DDR5' : 'DDR4';
      const ramType = ram.specifications['Type'];
      if (ramType && mbRamType && ramType !== mbRamType) {
        issues.push({
          type: 'error',
          message: `Memory mismatch: motherboard requires ${mbRamType}, selected kit is ${ramType}.`,
        });
      }
    }
    if (gpu && psu) {
      const psuWattage = parseInt(psu.specifications['Wattage']?.toString() || '0');
      const recPsu = parseInt(gpu.specifications['Recommended PSU']?.toString() || '0');
      if (psuWattage && recPsu && psuWattage < recPsu) {
        issues.push({
          type: 'warning',
          message: `PSU headroom warning: GPU recommends ${recPsu}W, selected unit is ${psuWattage}W.`,
        });
      }
    }

    return {
      compatible: issues.filter((i) => i.type === 'error').length === 0,
      issues,
    };
  };

  const recommendedItemsList = useMemo(() => {
    if (!recommendedBuild) return [];
    return [
      { key: 'cpu', label: 'Processor', product: getProductById(recommendedBuild.cpuId) },
      { key: 'gpu', label: 'Graphics Card', product: getProductById(recommendedBuild.gpuId) },
      { key: 'motherboard', label: 'Motherboard', product: getProductById(recommendedBuild.motherboardId) },
      { key: 'ram', label: 'Memory', product: getProductById(recommendedBuild.ramId) },
      { key: 'storage', label: 'Storage', product: getProductById(recommendedBuild.storageId) },
      { key: 'psu', label: 'Power Supply', product: getProductById(recommendedBuild.psuId) },
      { key: 'cabinet', label: 'Chassis', product: getProductById(recommendedBuild.cabinetId) },
      { key: 'cooler', label: 'Cooling', product: getProductById(recommendedBuild.coolerId) },
    ].filter((item): item is { key: string; label: string; product: Product } => item.product !== undefined);
  }, [recommendedBuild]);

  const recommendedBuildMap = useMemo(() => {
    const map: Record<string, Product> = {};
    recommendedItemsList.forEach((item) => {
      map[item.key] = item.product;
    });
    return map;
  }, [recommendedItemsList]);

  const compatibilityReport = recommendedBuild ? checkCompatibility(recommendedBuildMap) : null;
  const computedTotal = recommendedItemsList.reduce((acc, item) => acc + item.product.price, 0);

  // Real benchmark bars derived from the actual recommended CPU & GPU
  const perfMetrics = useMemo(() => {
    if (!recommendedBuild) return null;
    const cpuBench = recommendedBuildMap['cpu']?.benchmarks || {};
    const gpuBench = recommendedBuildMap['gpu']?.benchmarks || {};
    const gaming = Math.round(
      ((Number(Object.values(cpuBench)[0]) || 80) + (Number(Object.values(gpuBench)[0]) || 82)) / 2
    );
    const compute = Math.round(
      ((Number(Object.values(cpuBench)[1]) || 78) + (Number(Object.values(gpuBench)[2]) || 80)) / 2
    );
    const efficiency = Number(cpuBench['Power Efficiency']) || 82;
    return [
      { label: 'Gaming', score: Math.min(100, gaming) },
      { label: 'Compute', score: Math.min(100, compute) },
      { label: 'Efficiency', score: Math.min(100, efficiency) },
    ];
  }, [recommendedBuild, recommendedBuildMap]);

  const tierLabel =
    budget >= 260000
      ? '4K Flagship Tier'
      : budget >= 175000
        ? '4K Creator Tier'
        : budget >= 115000
          ? '1440p Ultra Tier'
          : '1080p High Tier';

  const spendBreakdown = useMemo(() => {
    if (!computedTotal || recommendedItemsList.length === 0) return [];
    const groups = [
      { label: 'GPU', keys: ['gpu'], color: 'bg-[#ff073a]' },
      { label: 'CPU', keys: ['cpu'], color: 'bg-white' },
      { label: 'Memory & SSD', keys: ['ram', 'storage'], color: 'bg-neutral-400' },
      { label: 'Platform', keys: ['motherboard', 'psu', 'cabinet', 'cooler'], color: 'bg-neutral-600' },
    ];
    return groups
      .map((g) => {
        const value = recommendedItemsList
          .filter((item) => g.keys.includes(item.key))
          .reduce((sum, item) => sum + item.product.price, 0);
        return { ...g, value, pct: Math.round((value / computedTotal) * 100) };
      })
      .filter((g) => g.value > 0);
  }, [computedTotal, recommendedItemsList]);

  const handleCopySummary = async () => {
    if (recommendedItemsList.length === 0) return;
    const lines = [
      `Lithos ${purpose} Build — ₹${computedTotal.toLocaleString('en-IN')}`,
      ...recommendedItemsList.map(
        (i) => `${i.label}: ${i.product.name} (₹${i.product.price.toLocaleString('en-IN')})`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      onShowNotification?.('Build summary copied', 'success');
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      onShowNotification?.('Copy unavailable in this browser', 'warning');
    }
  };

  const handleApplyBuildToDashboard = () => {
    if (!recommendedBuild) return;
    const buildMap: Record<string, Product> = {};
    recommendedItemsList.forEach((item) => {
      buildMap[item.product.category.toLowerCase()] = item.product;
    });
    onAddToBuild(buildMap, purpose);
  };

  const handleAddAllToCart = () => {
    if (recommendedItemsList.length === 0) return;
    recommendedItemsList.forEach((item) => onAddToCart(item.product));
    onShowNotification?.(`Added all ${recommendedItemsList.length} parts to cart`, 'success');
  };

  const handleAddSingle = (product: Product) => {
    onAddToCart(product);
    setAddedItemId(product.id);
    window.setTimeout(() => setAddedItemId((prev) => (prev === product.id ? null : prev)), 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="relative overflow-hidden optical-glass-strong glass-sheen p-6 sm:p-9 rounded-[30px] max-w-6xl mx-auto"
    >
      <div className="relative z-10 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={prefersReduced ? undefined : { rotate: 12, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              className="bg-white/[0.06] p-3 rounded-2xl border border-white/[0.12]"
            >
              <Sparkles className="w-5 h-5 text-[#ff073a]" />
            </motion.div>
            <div>
              <h2 className="text-white text-xl sm:text-2xl font-display font-semibold tracking-tight">
                AI Architecture Engine
              </h2>
              <p className="text-neutral-400 text-xs sm:text-sm">
                Configure budget and workload to map a balanced, socket-verified workstation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-300 shrink-0 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Socket · DDR5 · PSU checked</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Controls */}
          <div className="lg:col-span-5 space-y-7">
            {/* Budget Slider + Quick Presets */}
            <div className="space-y-4 pb-6 border-b border-white/[0.08]">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-neutral-300 block">
                    Target Budget
                  </label>
                  <span className="text-[11px] font-mono text-neutral-500">{tierLabel}</span>
                </div>
                <span className="text-white font-mono text-xl font-semibold inline-flex items-center tabular-nums">
                  ₹<GlassCounter value={budget} follow locales="en-IN" />
                </span>
              </div>

              <div className="py-1">
                <RangeSlider
                  theme="dark"
                  color="#ff073a"
                  size="md"
                  label="Budget"
                  min={40000}
                  max={350000}
                  step={5000}
                  value={budget}
                  onChange={(val) => setBudget(val)}
                  showValue={false}
                />
              </div>

              {/* Liquid spring preset tier buttons */}
              <div className="grid grid-cols-4 gap-1.5">
                {BUDGET_PRESETS.map((preset) => {
                  const active = budget === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setBudget(preset.value)}
                      className={`relative py-2 rounded-xl text-center cursor-pointer transition-colors active:scale-95 ${
                        active ? 'text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="builder-budget-preset"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-white/[0.12] border border-white/25"
                        />
                      ) : (
                        <span className="absolute inset-0 rounded-xl bg-white/[0.025] border border-white/[0.06]" />
                      )}
                      <span className="relative z-10 block font-mono text-xs font-semibold tabular-nums">
                        {preset.label}
                      </span>
                      <span className="relative z-10 block text-[10px] text-neutral-400">
                        {preset.tier}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Workload Purpose Grid */}
            <div className="space-y-3">
              <label className="text-xs sm:text-sm font-medium text-neutral-300 block">
                Primary Workload
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PURPOSES.map((p) => {
                  const IconComponent = p.icon;
                  const isSelected = purpose === p.value;
                  return (
                    <motion.button
                      key={p.value}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPurpose(p.value)}
                      className={`p-3.5 rounded-2xl text-left cursor-pointer transition-colors duration-200 flex items-start gap-3 relative overflow-hidden ${
                        isSelected ? 'text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="builder-purpose-active"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-2xl bg-white/[0.09] border border-white/30"
                        />
                      ) : (
                        <span className="absolute inset-0 rounded-2xl bg-white/[0.02] border border-white/[0.07] hover:border-white/[0.16] transition-colors" />
                      )}
                      <div
                        className={`relative z-10 p-2 rounded-xl shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#ff073a] text-white'
                            : 'bg-white/[0.05] text-neutral-400'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="relative z-10 flex-1 min-w-0">
                        <p className="text-xs sm:text-[13px] font-semibold text-white mb-0.5">
                          {p.label}
                        </p>
                        <p className="text-[11px] text-neutral-400 leading-snug">{p.desc}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <GlassActionButton
              material="tinted"
              size="lg"
              icon={<Zap className="w-4 h-4" />}
              pendingLabel="Architecting"
              successLabel="Rig Ready"
              resetAfter={2200}
              onAction={handleGenerateBuild}
              disabled={loading}
              className="w-full bg-[#ff073a] text-white font-semibold text-sm sm:text-base"
            >
              Generate Optimal Rig
            </GlassActionButton>
          </div>

          {/* Right Live Schematic / Diagnostics / Build Results */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading-diagnostics"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="rounded-[26px] border border-white/[0.1] bg-[#07070b] overflow-hidden flex flex-col justify-between min-h-[440px]"
                >
                  {/* Live Scanning Silicon Blueprint */}
                  <div className="relative h-48 sm:h-52 border-b border-white/[0.08]">
                    <SiliconBlueprintCanvas budget={budget} purpose={purpose} scanning={true} />
                    <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-neutral-300">
                      <span>Matching hardware topology</span>
                      <span className="tabular-nums text-white">
                        {Math.round(((loadingDiagnosticStep + 1) / 4) * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Clean Hairline Stage Progression */}
                  <div className="p-6 divide-y divide-white/[0.07]">
                    {DIAGNOSTIC_STAGES.map((stage, idx) => {
                      const isCompleted = loadingDiagnosticStep > idx;
                      const isActive = loadingDiagnosticStep === idx;
                      return (
                        <motion.div
                          key={stage.title}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: isActive || isCompleted ? 1 : 0.32, x: 0 }}
                          transition={{ duration: 0.32, delay: idx * 0.05, ease: EASE }}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                                isCompleted
                                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-400'
                                  : isActive
                                    ? 'bg-white/10 border-white/40 text-white'
                                    : 'border-white/10 text-neutral-600'
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="w-3 h-3" />
                              ) : isActive ? (
                                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                              ) : (
                                <span className="text-[10px] font-mono">{idx + 1}</span>
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className={`text-xs font-semibold ${isActive || isCompleted ? 'text-white' : 'text-neutral-500'}`}>
                                {stage.title}
                              </p>
                              <p className="text-[11px] text-neutral-500 truncate">{stage.detail}</p>
                            </div>
                          </div>
                          {isActive && (
                            <span className="text-[10px] font-mono text-[#ff073a] shrink-0">
                              Checking
                            </span>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              ) : recommendedBuild ? (
                <motion.div
                  key="recommended-results"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                  className="space-y-6"
                >
                  {/* Rationale */}
                  <div className="pb-5 border-b border-white/[0.08] space-y-1.5">
                    <p className="text-xs font-mono text-[#ff073a]">Recommended Architecture</p>
                    <p className="text-neutral-200 text-xs sm:text-sm leading-relaxed">
                      {recommendedBuild.rationale}
                    </p>
                  </div>

                  {error && (
                    <div className="bg-amber-950/30 border border-amber-500/30 p-3 rounded-xl flex items-center gap-2 text-xs text-amber-300">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Compatibility + Animated Budget Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {compatibilityReport && (
                      <div className="pb-3 sm:pb-0 sm:pr-4 sm:border-r border-b sm:border-b-0 border-white/[0.08] flex items-start gap-3">
                        {compatibilityReport.compatible && compatibilityReport.issues.length === 0 ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5 text-xs">
                          <p className="font-semibold text-white">
                            {compatibilityReport.compatible && compatibilityReport.issues.length === 0
                              ? 'All parts verified'
                              : compatibilityReport.compatible
                                ? 'Compatible with notes'
                                : 'Compatibility mismatch'}
                          </p>
                          <p className="text-[11px] text-neutral-400">
                            {compatibilityReport.issues[0]?.message || 'Socket, memory type & PSU headroom match.'}
                          </p>
                        </div>
                      </div>
                    )}

                    {(() => {
                      const pct = Math.round((computedTotal / budget) * 100);
                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 text-neutral-300 font-medium">
                              <Gauge className="w-3.5 h-3.5 text-[#ff073a]" />
                              Budget fit
                            </span>
                            <span className="font-mono text-white font-semibold tabular-nums">
                              {pct}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: Math.min(1, pct / 100) }}
                              transition={{ duration: 0.75, ease: EASE }}
                              style={{ transformOrigin: 'left' }}
                              className={`h-full rounded-full ${pct > 105 ? 'bg-amber-400' : 'bg-[#ff073a]'}`}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Animated Benchmark Balance Bars */}
                  {perfMetrics && (
                    <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/[0.08]">
                      {perfMetrics.map((m, i) => (
                        <div key={m.label} className="space-y-1.5">
                          <div className="flex justify-between text-[11px] font-mono tabular-nums">
                            <span className="text-neutral-400">{m.label}</span>
                            <span className="text-white font-semibold">{m.score}</span>
                          </div>
                          <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: m.score / 100 }}
                              transition={{ duration: 0.65, delay: 0.1 + i * 0.08, ease: EASE }}
                              style={{ transformOrigin: 'left' }}
                              className="h-full rounded-full bg-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Solid Segmented Spend Allocation Bar */}
                  {spendBreakdown.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex h-2 w-full rounded-full overflow-hidden gap-0.5">
                        {spendBreakdown.map((seg, i) => (
                          <motion.div
                            key={seg.label}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.55, delay: 0.15 + i * 0.06, ease: EASE }}
                            style={{ width: `${seg.pct}%`, transformOrigin: 'left' }}
                            className={`h-full ${seg.color}`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-neutral-400 tabular-nums">
                        {spendBreakdown.map((seg) => (
                          <span key={seg.label} className="inline-flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-sm ${seg.color}`} />
                            <span className="text-neutral-300">{seg.label}</span>
                            <span className="text-neutral-500">{seg.pct}%</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Staggered Component Rows with Edge-to-Edge Studio Thumbs */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0 },
                      show: { opacity: 1, transition: { staggerChildren: 0.045 } },
                    }}
                    initial="hidden"
                    animate="show"
                    className="divide-y divide-white/[0.07] max-h-[320px] overflow-y-auto pr-2 custom-scrollbar"
                  >
                    {recommendedItemsList.map((item) => {
                      const isAdded = addedItemId === item.product.id;
                      return (
                        <motion.div
                          key={item.key}
                          variants={{
                            hidden: { opacity: 0, y: 12 },
                            show: {
                              opacity: 1,
                              y: 0,
                              transition: { type: 'spring', stiffness: 360, damping: 28 },
                            },
                          }}
                          className="py-3 flex items-center justify-between gap-4 hover:bg-white/[0.025] px-1.5 rounded-xl transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={getOptimizedImageUrl(item.product.image, 128, 82)}
                              alt={item.product.name}
                              className="w-14 h-11 rounded-xl object-cover bg-[#08080c] border border-white/[0.07] shrink-0"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                              }}
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-mono text-neutral-500">{item.label}</p>
                              <p className="text-white text-xs sm:text-sm font-semibold truncate max-w-[210px] sm:max-w-[300px]">
                                {item.product.name}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-white text-xs sm:text-sm font-mono font-semibold tabular-nums">
                              ₹{item.product.price.toLocaleString('en-IN')}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAddSingle(item.product)}
                              className={`text-[11px] mt-0.5 cursor-pointer transition-colors inline-flex items-center gap-1 ${
                                isAdded ? 'text-emerald-400' : 'text-[#ff073a] hover:text-white'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3 h-3" /> Added
                                </>
                              ) : (
                                'Add to Cart'
                              )}
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>

                  {/* Pricing & Actions */}
                  <div className="pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="text-xs text-neutral-400 block">Estimated Total</span>
                      <span className="text-white text-2xl sm:text-3xl font-semibold font-mono inline-flex items-center tabular-nums">
                        ₹<GlassCounter value={computedTotal} follow locales="en-IN" />
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                      <GlassButton
                        material="tinted"
                        size="md"
                        icon={<ShoppingCart className="w-4 h-4" />}
                        iconPosition="start"
                        onClick={handleAddAllToCart}
                        className="flex-1 sm:flex-none bg-[#ff073a] text-white text-xs sm:text-sm font-semibold"
                      >
                        Add All to Cart
                      </GlassButton>
                      <GlassButton
                        material="clear"
                        size="md"
                        tint={0.35}
                        icon={<Check className="w-4 h-4" />}
                        iconPosition="start"
                        onClick={handleApplyBuildToDashboard}
                        className="flex-1 sm:flex-none text-white text-xs sm:text-sm font-semibold"
                      >
                        Save Build
                      </GlassButton>
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        aria-label="Copy build summary"
                        className="h-11 px-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.12] text-neutral-200 hover:text-white inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-all active:scale-95"
                      >
                        {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">{copiedSummary ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="blueprint-idle-stage"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="h-full min-h-[440px] rounded-[26px] border border-white/[0.09] bg-[#07070b] overflow-hidden flex flex-col"
                >
                  <div className="flex-1 relative min-h-[340px]">
                    <SiliconBlueprintCanvas budget={budget} purpose={purpose} scanning={false} />
                  </div>
                  <div className="px-6 py-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="text-white font-semibold">Live Architecture Preview · {purpose}</p>
                      <p className="text-neutral-500 text-[11px]">
                        Adjust the budget slider to scale die density, then generate your build.
                      </p>
                    </div>
                    <span className="font-mono text-neutral-300 tabular-nums">
                      ₹{budget.toLocaleString('en-IN')}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
