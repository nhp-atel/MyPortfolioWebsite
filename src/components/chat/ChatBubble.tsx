'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Message, AudioState } from '@/types/chat';
import { AudioControls } from './AudioControls';

interface ChatBubbleProps {
  message: Message;
  onAudioToggle?: (messageId: string, isPlaying: boolean) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onAudioToggle }) => {
  const isUser = message.role === 'user';
  const [audioState, setAudioState] = useState<AudioState>('idle');
  const [audioError, setAudioError] = useState<string | undefined>();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, []);

  const handlePlayAudio = async () => {
    try {
      setAudioState('loading');
      setAudioError(undefined);

      // Fetch audio from API
      const response = await fetch('/api/voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: message.content }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate audio');
      }

      // Create blob URL from audio data
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      // Clean up previous audio URL if exists
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      audioUrlRef.current = audioUrl;

      // Create and play audio element
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onplay = () => {
        setAudioState('playing');
        onAudioToggle?.(message.id, true);
      };

      audio.onpause = () => {
        if (audioState !== 'idle') {
          setAudioState('paused');
        }
      };

      audio.onended = () => {
        setAudioState('idle');
        onAudioToggle?.(message.id, false);
      };

      audio.onerror = () => {
        setAudioState('error');
        setAudioError('Playback failed');
        onAudioToggle?.(message.id, false);
      };

      await audio.play();
    } catch (error) {
      console.error('Audio generation error:', error);
      setAudioState('error');
      setAudioError(error instanceof Error ? error.message : 'Failed to generate audio');
      onAudioToggle?.(message.id, false);
    }
  };

  const handlePauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setAudioState('paused');
      onAudioToggle?.(message.id, false);
    }
  };

  const handleResumeAudio = async () => {
    if (audioRef.current) {
      try {
        await audioRef.current.play();
        setAudioState('playing');
        onAudioToggle?.(message.id, true);
      } catch (error) {
        console.error('Resume error:', error);
        setAudioState('error');
        setAudioError('Failed to resume playback');
      }
    }
  };

  // Pause audio when another message starts playing
  useEffect(() => {
    const handleOtherAudioPlaying = () => {
      if (audioState === 'playing' && audioRef.current) {
        audioRef.current.pause();
        setAudioState('paused');
      }
    };

    window.addEventListener('audio-playing', handleOtherAudioPlaying);
    return () => window.removeEventListener('audio-playing', handleOtherAudioPlaying);
  }, [audioState]);

  return (
    <motion.div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
      initial={{ opacity: 0, y: 20, x: isUser ? 20 : -20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
    >
      <motion.div
        className={`
          relative max-w-[80%] md:max-w-[70%] px-4 py-3 rounded-2xl
          ${isUser
            ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-none shadow-colored-primary'
            : 'bg-white/80 backdrop-blur-sm text-gray-900 rounded-bl-none shadow-soft-md border border-gray-100/50'
          }
        `}
        whileHover={{ scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        {/* Subtle glow for user messages */}
        {isUser && (
          <div className="absolute inset-0 bg-gradient-to-br from-primary-400/20 to-accent-500/20 rounded-2xl rounded-br-none blur-xl opacity-50" />
        )}

        <p className="relative text-sm md:text-base whitespace-pre-wrap break-words">
          {message.content}
        </p>
        <div className={`relative flex items-center gap-2 mt-2 ${
          isUser ? 'text-primary-100' : 'text-gray-500'
        }`}>
          <span className="text-xs">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
          {!isUser && (
            <>
              <span className="text-xs">•</span>
              <AudioControls
                audioState={audioState}
                onPlay={handlePlayAudio}
                onPause={handlePauseAudio}
                onResume={handleResumeAudio}
                error={audioError}
                isDark={false}
                size="sm"
              />
            </>
          )}
        </div>
        {audioError && audioState === 'error' && (
          <motion.p
            className="text-xs text-red-500 mt-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {audioError}
          </motion.p>
        )}
      </motion.div>
    </motion.div>
  );
};
