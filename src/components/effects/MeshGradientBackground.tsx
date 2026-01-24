'use client';

import React from 'react';

interface MeshGradientBackgroundProps {
  className?: string;
}

/**
 * MeshGradientBackground
 *
 * Animated multi-layer gradient background with subtle color shifts.
 * Uses primary blue and accent purple colors with a 15s animation cycle.
 */
export const MeshGradientBackground: React.FC<MeshGradientBackgroundProps> = ({
  className = '',
}) => {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Base gradient layer */}
      <div
        className="absolute inset-0 mesh-gradient opacity-80"
        style={{
          background: `
            radial-gradient(ellipse at 20% 0%, rgba(14, 165, 233, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 0%, rgba(139, 92, 246, 0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 40% 100%, rgba(139, 92, 246, 0.1) 0%, transparent 50%),
            radial-gradient(ellipse at 60% 50%, rgba(14, 165, 233, 0.08) 0%, transparent 50%),
            linear-gradient(135deg, #f0f9ff 0%, #ffffff 25%, #faf5ff 50%, #ffffff 75%, #f0f9ff 100%)
          `,
          backgroundSize: '200% 200%',
          animation: 'meshGradient 15s ease infinite',
        }}
      />

      {/* Animated radial gradient overlay */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `
            radial-gradient(circle at 30% 20%, rgba(14, 165, 233, 0.2) 0%, transparent 40%),
            radial-gradient(circle at 70% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 40%)
          `,
          animation: 'meshGradient 20s ease infinite reverse',
        }}
      />

      {/* Subtle noise texture for depth (optional) */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
