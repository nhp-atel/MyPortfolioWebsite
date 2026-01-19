'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

export type VideoState = 'idle' | 'loading' | 'playing' | 'error';

export interface VideoPlayerProps {
  videoUrl?: string | null;
  isLoading?: boolean;
  fallbackImage: string;
  fallbackAlt?: string;
  onError?: (error: Error) => void;
  onEnded?: () => void;
  className?: string;
}

/**
 * VideoPlayer component for displaying talking avatar videos
 * Features:
 * - Circular design matching avatar styling
 * - Gradient border animation
 * - Loading state with spinner
 * - Error handling with fallback to image
 * - Autoplay support
 */
export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  isLoading = false,
  fallbackImage,
  fallbackAlt = 'Avatar',
  onError,
  onEnded,
  className = '',
}) => {
  const [videoState, setVideoState] = useState<VideoState>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);

  // Determine current state
  const currentState: VideoState = isLoading
    ? 'loading'
    : videoUrl
    ? videoState
    : 'idle';

  // Handle video URL changes
  useEffect(() => {
    if (!videoUrl) {
      setVideoState('idle');
      return;
    }

    setVideoState('loading');

    // Reset video element
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [videoUrl]);

  // Handle video events
  const handleCanPlay = () => {
    setVideoState('playing');
    if (videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.error('Video autoplay failed:', error);
        setVideoState('error');
        onError?.(error);
      });
    }
  };

  const handleError = (error: any) => {
    console.error('Video playback error:', error);
    setVideoState('error');
    onError?.(new Error('Video playback failed'));
  };

  const handleEnded = () => {
    setVideoState('idle');
    onEnded?.();
  };

  return (
    <div className={`relative ${className}`}>
      {/* Gradient border effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full blur-lg opacity-50 animate-pulse-slow"></div>

      {/* Video/Image container */}
      <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white shadow-xl">
        {/* Show video when playing or loading */}
        {videoUrl && currentState !== 'error' && currentState !== 'idle' && (
          <video
            ref={videoRef}
            src={videoUrl}
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            playsInline
            muted={false}
            onCanPlay={handleCanPlay}
            onError={handleError}
            onEnded={handleEnded}
          />
        )}

        {/* Show fallback image when idle or error */}
        {(currentState === 'idle' || currentState === 'error') && (
          <Image
            src={fallbackImage}
            alt={fallbackAlt}
            fill
            className="object-cover"
            priority
          />
        )}

        {/* Loading spinner overlay */}
        {currentState === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        )}

        {/* Error indicator (subtle, doesn't block image) */}
        {currentState === 'error' && (
          <div className="absolute bottom-0 left-0 right-0 bg-red-500 bg-opacity-80 text-white text-xs py-1 px-2 text-center">
            Video error
          </div>
        )}
      </div>

      {/* Loading text below avatar */}
      {currentState === 'loading' && (
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <p className="text-xs text-gray-500 animate-pulse">
            Generating video...
          </p>
        </div>
      )}
    </div>
  );
};
