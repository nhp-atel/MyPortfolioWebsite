'use client';

import React from 'react';

interface FloatingBlobsProps {
  className?: string;
}

/**
 * FloatingBlobs
 *
 * Creates floating gradient blobs with different sizes and animations.
 * 3-4 soft gradient blobs with independent float animations (20-40s cycles).
 */
export const FloatingBlobs: React.FC<FloatingBlobsProps> = ({
  className = '',
}) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Blob 1 - Top left, large */}
      <div
        className="absolute -top-20 -left-20 w-72 h-72 rounded-full animate-blob-float opacity-30 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.6) 0%, rgba(14, 165, 233, 0) 70%)',
        }}
      />

      {/* Blob 2 - Top right, medium */}
      <div
        className="absolute -top-10 right-1/4 w-56 h-56 rounded-full animate-blob-float-delayed opacity-25 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.6) 0%, rgba(139, 92, 246, 0) 70%)',
          animationDelay: '-5s',
        }}
      />

      {/* Blob 3 - Bottom right, large */}
      <div
        className="absolute bottom-10 -right-10 w-80 h-80 rounded-full animate-blob-float-slow opacity-25 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.5) 0%, rgba(139, 92, 246, 0) 70%)',
          animationDelay: '-10s',
        }}
      />

      {/* Blob 4 - Bottom left, small */}
      <div
        className="absolute bottom-1/4 left-10 w-44 h-44 rounded-full animate-blob-float opacity-20 blur-2xl"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.5) 0%, rgba(14, 165, 233, 0) 70%)',
          animationDelay: '-15s',
        }}
      />

      {/* Blob 5 - Center, very subtle */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full animate-blob-float-delayed opacity-10 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.4) 0%, rgba(139, 92, 246, 0.2) 50%, transparent 70%)',
          animationDelay: '-8s',
        }}
      />
    </div>
  );
};
