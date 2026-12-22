import React from 'react';

interface ProductSkeletonProps extends React.SVGProps<SVGSVGElement> {
  category?: string;
}

export const ProductSkeleton: React.FC<ProductSkeletonProps> = ({ category, ...props }) => {
  const cat = category?.toLowerCase() || '';

  // Generic box skeleton for unknown or general peripheral categories
  const isSpecialized =
    cat.includes('processor') ||
    cat.includes('graphics') ||
    cat.includes('gpu') ||
    cat.includes('cooler') ||
    cat.includes('motherboard') ||
    cat.includes('storage') ||
    cat.includes('ssd') ||
    cat.includes('hdd') ||
    cat.includes('ram') ||
    cat.includes('memory');

  if (!cat || !isSpecialized) {
    return (
      <svg
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
        style={
          {
            '--brand-primary': '#ff073a',
            '--bg': '#171717',
            '--base': '#1a1a1a',
            '--highlight': '#2a2a2a',
            background: 'var(--bg)',
            width: '100%',
            height: '100%',
            borderRadius: '16px',
          } as React.CSSProperties
        }
        {...props}
      >
        <style>
          {`
            .generic-chip { fill: var(--highlight); animation: generic-pulse 1.5s ease-in-out infinite; }
            @keyframes generic-pulse {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 1; fill: var(--brand-primary); }
            }
          `}
        </style>
        <g transform="translate(100, 100)">
          <rect width="200" height="200" rx="16" fill="var(--base)" />
          <rect className="generic-chip" x="50" y="50" width="100" height="100" rx="8" />
        </g>
      </svg>
    );
  }

  // Processors / CPUs
  if (cat.includes('processor')) {
    return (
      <svg
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
        style={
          {
            '--brand-primary': '#ff073a',
            '--bg': '#171717',
            '--base': '#1a1a1a',
            '--highlight': '#2a2a2a',
            '--pin': '#ffd700',
            background: 'var(--bg)',
            width: '100%',
            height: '100%',
            borderRadius: '16px',
          } as React.CSSProperties
        }
        {...props}
      >
        <style>
          {`
            .cpu-core { fill: var(--highlight); animation: cpu-pulse 1.5s ease-in-out infinite; }
            @keyframes cpu-pulse {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 1; fill: var(--brand-primary); }
            }
          `}
        </style>
        <g transform="translate(100, 100)">
          <rect width="200" height="200" rx="8" fill="var(--pin)" opacity="0.5" />
          <rect width="180" height="180" x="10" y="10" rx="4" fill="var(--base)" />
          <rect className="cpu-core" x="60" y="60" width="80" height="80" rx="2" />
        </g>
      </svg>
    );
  }

  // Graphics Cards / GPUs
  if (cat.includes('graphics') || cat.includes('gpu')) {
    return (
      <svg
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
        style={
          {
            '--brand-primary': '#ff073a',
            '--bg': '#171717',
            '--base': '#1a1a1a',
            '--highlight': '#2a2a2a',
            background: 'var(--bg)',
            width: '100%',
            height: '100%',
            borderRadius: '16px',
          } as React.CSSProperties
        }
        {...props}
      >
        <style>
          {`
            .gpu-fan { fill: var(--highlight); transform-origin: center; animation: fan-spin 3s linear infinite; }
            .gpu-accent { fill: var(--highlight); animation: gpu-pulse 1.5s ease-in-out infinite; }
            @keyframes gpu-pulse {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 1; fill: var(--brand-primary); }
            }
            @keyframes fan-spin {
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
        <g transform="translate(40, 120)">
          <rect width="320" height="120" rx="8" fill="var(--base)" />
          <path d="M20 120h280m20 0h20" stroke="#ffd700" strokeWidth="6" strokeDasharray="4 2" opacity=".6" />
          
          <circle cx="100" cy="60" r="45" fill="var(--bg)" />
          <g transform="translate(100, 60)">
            <circle className="gpu-fan" cx="0" cy="0" r="40" strokeDasharray="10 10" strokeWidth="15" fill="none" stroke="var(--highlight)" />
            <circle cx="0" cy="0" r="10" className="gpu-accent" />
          </g>
          
          <circle cx="220" cy="60" r="45" fill="var(--bg)" />
          <g transform="translate(220, 60)">
            <circle className="gpu-fan" cx="0" cy="0" r="40" strokeDasharray="10 10" strokeWidth="15" fill="none" stroke="var(--highlight)" />
            <circle cx="0" cy="0" r="10" className="gpu-accent" />
          </g>
        </g>
      </svg>
    );
  }

  // CPU Coolers
  if (cat.includes('cooler')) {
    return (
      <svg
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
        style={
          {
            '--brand-primary': '#ff073a',
            '--bg': '#171717',
            '--base': '#1a1a1a',
            '--highlight': '#2a2a2a',
            background: 'var(--bg)',
            width: '100%',
            height: '100%',
            borderRadius: '16px',
          } as React.CSSProperties
        }
        {...props}
      >
        <style>
          {`
            .cooler-fan { fill: var(--highlight); transform-origin: center; animation: fan-spin 2s linear infinite; }
            .cooler-accent { fill: var(--highlight); animation: cooler-pulse 1.5s ease-in-out infinite; }
            @keyframes cooler-pulse {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 1; fill: var(--brand-primary); }
            }
            @keyframes fan-spin {
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
        <g transform="translate(100, 100)">
          <rect width="200" height="200" rx="100" fill="var(--base)" />
          <rect width="180" height="180" x="10" y="10" rx="90" fill="var(--bg)" />
          <g transform="translate(100, 100)">
             <circle className="cooler-fan" cx="0" cy="0" r="80" strokeDasharray="20 20" strokeWidth="30" fill="none" stroke="var(--highlight)" />
             <circle cx="0" cy="0" r="20" className="cooler-accent" />
          </g>
        </g>
      </svg>
    );
  }

  // Motherboards
  if (cat.includes('motherboard')) {
    return (
      <svg
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
        style={
          {
            '--brand-primary': '#ff073a',
            '--bg': '#171717',
            '--base': '#1a1a1a',
            '--highlight': '#2a2a2a',
            background: 'var(--bg)',
            width: '100%',
            height: '100%',
            borderRadius: '16px',
          } as React.CSSProperties
        }
        {...props}
      >
        <style>
          {`
            .mobo-pulse { fill: var(--highlight); animation: mobo-pulse 1.5s ease-in-out infinite; }
            @keyframes mobo-pulse {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 1; fill: var(--brand-primary); }
            }
          `}
        </style>
        <g transform="translate(60, 40)">
          <rect width="280" height="320" rx="8" fill="var(--base)" />
          {/* CPU Socket */}
          <rect x="100" y="60" width="80" height="80" rx="4" fill="var(--bg)" />
          <rect className="mobo-pulse" x="120" y="80" width="40" height="40" rx="2" />
          {/* RAM Slots */}
          <rect x="220" y="50" width="10" height="100" rx="2" fill="var(--bg)" />
          <rect x="240" y="50" width="10" height="100" rx="2" fill="var(--bg)" />
          {/* PCIe Slots */}
          <rect x="40" y="180" width="180" height="15" rx="2" fill="var(--bg)" />
          <rect x="40" y="220" width="180" height="15" rx="2" fill="var(--bg)" />
          {/* Chipset */}
          <rect className="mobo-pulse" x="180" y="240" width="60" height="60" rx="4" style={{ animationDelay: '0.2s' }} />
        </g>
      </svg>
    );
  }

  // Storage
  if (cat.includes('storage') || cat.includes('ssd') || cat.includes('hdd')) {
    return (
      <svg
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
        style={
          {
            '--brand-primary': '#ff073a',
            '--bg': '#171717',
            '--base': '#1a1a1a',
            '--highlight': '#2a2a2a',
            background: 'var(--bg)',
            width: '100%',
            height: '100%',
            borderRadius: '16px',
          } as React.CSSProperties
        }
        {...props}
      >
        <style>
          {`
            .storage-pulse { fill: var(--highlight); animation: storage-pulse 1.5s ease-in-out infinite; }
            @keyframes storage-pulse {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 1; fill: var(--brand-primary); }
            }
          `}
        </style>
        <g transform="translate(100, 60)">
          <rect width="200" height="280" rx="8" fill="var(--base)" />
          <rect x="20" y="20" width="160" height="180" rx="4" fill="var(--bg)" />
          <rect className="storage-pulse" x="40" y="40" width="120" height="140" rx="2" />
          <rect x="60" y="220" width="80" height="40" rx="2" fill="var(--bg)" />
        </g>
      </svg>
    );
  }

  // RAM
  return (
    <svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      style={
        {
          '--brand-primary': '#ff073a',
          '--bg': '#171717',
          '--pcb': '#1a1a1a',
          '--pin': '#ffd700',
          '--chip': '#2a2a2a',
          background: 'var(--bg)',
          width: '100%',
          height: '100%',
          borderRadius: '16px',
        } as React.CSSProperties
      }
      {...props}
    >
      <style>
        {`
          .ram-chip { fill: var(--chip); animation: ram-pulse 1.5s ease-in-out infinite; }
          .ram-chip:nth-child(2) { animation-delay: 0.1s; }
          .ram-chip:nth-child(3) { animation-delay: 0.2s; }
          .ram-chip:nth-child(4) { animation-delay: 0.3s; }
          @keyframes ram-pulse {
            0%, 100% { opacity: 0.4; }
            50% { opacity: 1; fill: var(--brand-primary); }
          }
        `}
      </style>
      <g transform="translate(0, 150)">
        <rect width="400" height="100" rx="4" fill="var(--pcb)" />
        <path
          d="M20 90h160m20 0h180"
          stroke="var(--pin)"
          strokeWidth="6"
          strokeDasharray="4 2"
          opacity=".6"
        />
        <path d="M185 85h10v15h-10z" fill="var(--bg)" />
        <rect className="ram-chip" x="30" y="25" width="60" height="45" rx="2" />
        <rect className="ram-chip" x="110" y="25" width="60" height="45" rx="2" />
        <rect className="ram-chip" x="230" y="25" width="60" height="45" rx="2" />
        <rect className="ram-chip" x="310" y="25" width="60" height="45" rx="2" />
      </g>
    </svg>
  );
};
