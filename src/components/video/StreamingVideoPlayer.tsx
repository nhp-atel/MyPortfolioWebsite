'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useStreamingAvatar } from '@/lib/streaming/useStreamingAvatar';
import { VideoPlayer } from './VideoPlayer';
import type { StreamingSessionConfig } from '@/types/streaming';

export interface StreamingVideoPlayerProps {
  text: string;
  fallbackImage: string;
  fallbackAlt?: string;
  autoStart?: boolean;
  config?: StreamingSessionConfig;
  onSessionStart?: () => void;
  onSessionEnd?: () => void;
  onError?: (error: Error) => void;
  className?: string;
}

type PlayerState = 'idle' | 'connecting' | 'ready' | 'speaking' | 'error';

/**
 * Streaming Video Player Component
 *
 * Unified component for HeyGen streaming avatar with automatic fallback to legacy mode.
 *
 * Features:
 * - Real-time WebRTC streaming with sub-second latency
 * - Automatic fallback to legacy video generation on error
 * - State-based glow colors (idle/connecting/ready/speaking/error)
 * - Floating animation when idle
 * - Ripple effect when speaking
 * - Enhanced loading skeleton with shimmer
 */
export const StreamingVideoPlayer: React.FC<StreamingVideoPlayerProps> = ({
  text,
  fallbackImage,
  fallbackAlt = 'Avatar',
  autoStart = false,
  config = {},
  onSessionStart,
  onSessionEnd,
  onError,
  className = '',
}) => {
  const [activeMode, setActiveMode] = useState<'streaming' | 'legacy'>('streaming');
  const [legacyVideoUrl, setLegacyVideoUrl] = useState<string | null>(null);
  const [isGeneratingLegacy, setIsGeneratingLegacy] = useState(false);

  // Check if streaming is enabled
  const streamingEnabled = process.env.NEXT_PUBLIC_HEYGEN_STREAMING_ENABLED === 'true';

  const { state, initializeSession, speak, stopSession, videoRef } = useStreamingAvatar({
    talkingPhotoId: config.talkingPhotoId || process.env.NEXT_PUBLIC_HEYGEN_TALKING_PHOTO_ID,
    voiceId: config.voiceId || process.env.NEXT_PUBLIC_HEYGEN_VOICE_ID,
    quality: config.quality || 'high',
  });

  // Determine current player state for styling
  const playerState: PlayerState = useMemo(() => {
    if (state.status === 'error') return 'error';
    if (state.isSpeaking) return 'speaking';
    if (state.status === 'ready') return 'ready';
    if (state.status === 'initializing' || state.status === 'connecting') return 'connecting';
    return 'idle';
  }, [state.status, state.isSpeaking]);

  // Glow classes based on state
  const glowClasses: Record<PlayerState, string> = {
    idle: 'shadow-[0_0_30px_rgba(156,163,175,0.4)]',
    connecting: 'shadow-[0_0_35px_rgba(14,165,233,0.5)] animate-glow-pulse',
    ready: 'shadow-[0_0_30px_rgba(34,197,94,0.5)]',
    speaking: 'shadow-[0_0_40px_rgba(168,85,247,0.6)] animate-glow-pulse',
    error: 'shadow-[0_0_30px_rgba(239,68,68,0.5)]',
  };

  // Border glow gradient based on state
  const borderGradients: Record<PlayerState, string> = {
    idle: 'from-gray-300 to-gray-400',
    connecting: 'from-primary-400 to-primary-600',
    ready: 'from-green-400 to-green-600',
    speaking: 'from-accent-400 via-purple-500 to-accent-600',
    error: 'from-red-400 to-red-600',
  };

  const pollForVideoUrl = async (videoId: string) => {
    const maxAttempts = 60;
    const intervalMs = 5000;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const response = await fetch(`/api/video?videoId=${encodeURIComponent(videoId)}`);

      if (!response.ok) {
        throw new Error('Failed to check video status');
      }

      const data = await response.json();

      if (data.status === 'completed' && data.videoUrl) {
        return data.videoUrl as string;
      }

      if (data.status === 'failed') {
        throw new Error(data.error || 'Video generation failed');
      }

      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error('Video generation timeout');
  };

  /**
   * Handle streaming session start
   */
  const handleStartStreaming = async () => {
    try {
      await initializeSession();
      onSessionStart?.();

      // Speak the text once ready
      if (text) {
        await speak(text);
      }
    } catch (error: any) {
      console.error('Streaming initialization error:', error);
      onError?.(error);

      // Fallback to legacy mode
      setActiveMode('legacy');
      await generateLegacyVideo();
    }
  };

  /**
   * Generate legacy video as fallback
   */
  const generateLegacyVideo = async () => {
    try {
      setIsGeneratingLegacy(true);

      const response = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Legacy video generation failed');
      }

      const data = await response.json();
      if (data.videoUrl) {
        setLegacyVideoUrl(data.videoUrl);
      } else if (data.videoId) {
        const videoUrl = await pollForVideoUrl(data.videoId);
        setLegacyVideoUrl(videoUrl);
      }
    } catch (error: any) {
      console.error('Legacy video error:', error);
      onError?.(error);
    } finally {
      setIsGeneratingLegacy(false);
    }
  };

  /**
   * Handle session stop
   */
  const handleStopSession = async () => {
    await stopSession();
    onSessionEnd?.();
  };

  /**
   * Auto-start if requested
   */
  useEffect(() => {
    if (autoStart && streamingEnabled && activeMode === 'streaming') {
      handleStartStreaming();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, streamingEnabled, activeMode]);

  /**
   * Fallback to legacy if streaming is disabled
   */
  if (!streamingEnabled || activeMode === 'legacy') {
    return (
      <VideoPlayer
        videoUrl={legacyVideoUrl}
        isLoading={isGeneratingLegacy}
        fallbackImage={fallbackImage}
        fallbackAlt={fallbackAlt}
        onError={onError}
        className={className}
      />
    );
  }

  /**
   * Render streaming UI
   */
  return (
    <motion.div
      className={`relative ${className}`}
      animate={playerState === 'idle' ? { y: [0, -8, 0] } : {}}
      transition={playerState === 'idle' ? { repeat: Infinity, duration: 4, ease: 'easeInOut' } : {}}
    >
      {/* Animated gradient border glow */}
      <motion.div
        className={`absolute inset-0 bg-gradient-to-r ${borderGradients[playerState]} rounded-full blur-xl`}
        animate={{
          opacity: playerState === 'speaking' ? [0.5, 0.8, 0.5] : 0.5,
          scale: playerState === 'speaking' ? [1, 1.05, 1] : 1,
        }}
        transition={{
          duration: playerState === 'speaking' ? 1 : 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Ripple effects when speaking */}
      <AnimatePresence>
        {playerState === 'speaking' && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full border-2 border-accent-400"
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.5,
                  ease: 'easeOut',
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Video/Image container */}
      <div
        className={`
          relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden
          border-4 border-white
          ${glowClasses[playerState]}
          transition-shadow duration-500
        `}
      >
        {/* Streaming video */}
        {state.isInitialized && state.status !== 'error' && (
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            playsInline
            muted={false}
          />
        )}

        {/* Fallback image when idle or error */}
        {(state.status === 'idle' || state.status === 'error') && (
          <Image
            src={fallbackImage}
            alt={fallbackAlt}
            fill
            className="object-cover"
            priority
          />
        )}

        {/* Loading state with shimmer */}
        <AnimatePresence>
          {(state.status === 'initializing' || state.status === 'connecting') && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary-100/80 to-accent-100/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Animated spinner */}
              <div className="relative">
                <motion.div
                  className="w-12 h-12 border-4 border-primary-200 rounded-full"
                  style={{ borderTopColor: 'transparent' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <motion.div
                  className="absolute inset-0 w-12 h-12 border-4 border-transparent border-t-accent-500 rounded-full"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              </div>
              <motion.p
                className="mt-3 text-xs text-gray-700 font-medium"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {state.status === 'initializing' ? 'Initializing...' : 'Connecting...'}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Speaking indicator */}
        <AnimatePresence>
          {state.isSpeaking && (
            <motion.div
              className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black/30 backdrop-blur-sm rounded-full px-2 py-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <div className="flex gap-1 items-end h-4">
                {[0, 1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-white rounded-full"
                    animate={{
                      height: ['30%', '100%', '30%'],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      delay: i * 0.1,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error indicator */}
        <AnimatePresence>
          {state.status === 'error' && (
            <motion.div
              className="absolute bottom-0 left-0 right-0 bg-red-500/90 backdrop-blur-sm text-white text-xs py-1.5 px-2 text-center"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
            >
              Streaming error
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
        <AnimatePresence mode="wait">
          {state.status === 'idle' && (
            <motion.button
              key="start"
              onClick={handleStartStreaming}
              className="px-5 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-full shadow-lg hover:shadow-xl transition-shadow"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start Live
            </motion.button>
          )}

          {(state.status === 'ready' || state.status === 'speaking') && (
            <motion.button
              key="stop"
              onClick={handleStopSession}
              className="px-5 py-1.5 text-xs font-medium text-white bg-red-500 rounded-full shadow-lg hover:shadow-xl transition-shadow"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Stop
            </motion.button>
          )}

          {state.status === 'error' && (
            <motion.p
              key="error"
              className="text-xs text-red-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Error - switching to legacy mode
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
