import React from 'react';

interface RAMSkeletonProps extends React.SVGProps<SVGSVGElement> {}

export const RAMSkeleton: React.FC<RAMSkeletonProps> = (props) => {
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
