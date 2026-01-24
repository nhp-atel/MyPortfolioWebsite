'use client';

import React from 'react';

type BlobState = 'idle' | 'connecting' | 'ready' | 'speaking' | 'error';

interface MorphingBlobProps {
  state?: BlobState;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * MorphingBlob
 *
 * Organic blob background that morphs its shape with CSS border-radius animation.
 * Changes gradient fill based on state.
 */
export const MorphingBlob: React.FC<MorphingBlobProps> = ({
  state = 'idle',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-36 h-36',
    md: 'w-48 h-48',
    lg: 'w-64 h-64',
  };

  const gradientColors: Record<BlobState, string> = {
    idle: 'from-gray-200 via-gray-300 to-gray-200',
    connecting: 'from-primary-300 via-primary-400 to-primary-300',
    ready: 'from-green-300 via-green-400 to-green-300',
    speaking: 'from-accent-300 via-purple-400 to-accent-300',
    error: 'from-red-300 via-red-400 to-red-300',
  };

  const glowClasses: Record<BlobState, string> = {
    idle: 'glow-idle',
    connecting: 'glow-connecting',
    ready: 'glow-ready',
    speaking: 'glow-speaking',
    error: 'glow-error',
  };

  return (
    <div className={`relative ${sizeClasses[size]} ${className}`}>
      {/* Morphing blob background */}
      <div
        className={`
          absolute inset-0
          bg-gradient-to-br ${gradientColors[state]}
          animate-morph-blob
          opacity-60
          blur-xl
          ${glowClasses[state]}
        `}
        style={{
          animationDuration: state === 'speaking' ? '4s' : '8s',
        }}
      />

      {/* Secondary blob layer for depth */}
      <div
        className={`
          absolute inset-2
          bg-gradient-to-tr ${gradientColors[state]}
          animate-morph-blob
          opacity-40
          blur-lg
        `}
        style={{
          animationDuration: state === 'speaking' ? '3s' : '6s',
          animationDelay: '-2s',
        }}
      />
    </div>
  );
};
