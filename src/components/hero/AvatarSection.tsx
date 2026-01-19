'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { AudioControls } from '@/components/chat/AudioControls';
import { AudioState } from '@/types/chat';

interface AvatarSectionProps {
  name: string;
  title: string;
  tagline: string;
  summary?: string;
  avatarUrl?: string;
}

export const AvatarSection: React.FC<AvatarSectionProps> = ({
  name,
  title,
  tagline,
  summary,
  avatarUrl = '/avatar.png'
}) => {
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
    if (!summary) return;

    try {
      setAudioState('loading');
      setAudioError(undefined);

      // Combine all text for TTS
      const fullText = `${name}, ${title}. ${tagline}. ${summary}`;

      // Fetch audio from API
      const response = await fetch('/api/voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: fullText }),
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

      audio.onplay = () => setAudioState('playing');
      audio.onpause = () => {
        if (audioState !== 'idle') {
          setAudioState('paused');
        }
      };
      audio.onended = () => setAudioState('idle');
      audio.onerror = () => {
        setAudioState('error');
        setAudioError('Playback failed');
      };

      await audio.play();
    } catch (error) {
      console.error('Audio generation error:', error);
      setAudioState('error');
      setAudioError(error instanceof Error ? error.message : 'Failed to generate audio');
    }
  };

  const handlePauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setAudioState('paused');
    }
  };

  const handleResumeAudio = async () => {
    if (audioRef.current) {
      try {
        await audioRef.current.play();
        setAudioState('playing');
      } catch (error) {
        console.error('Resume error:', error);
        setAudioState('error');
        setAudioError('Failed to resume playback');
      }
    }
  };
  return (
    <div className="flex flex-col items-center text-center space-y-6">
      {/* Avatar with gradient border */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full blur-lg opacity-50 animate-pulse-slow"></div>
        <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white shadow-xl">
          <Image
            src={avatarUrl}
            alt={`${name}'s avatar`}
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      {/* Name and Title */}
      <div className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
          {name}
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 font-medium">
          {title}
        </p>
        <p className="text-base md:text-lg text-gray-500 max-w-2xl">
          {tagline}
        </p>
        {summary && (
          <div className="flex items-center justify-center gap-2 mt-4">
            <AudioControls
              audioState={audioState}
              onPlay={handlePlayAudio}
              onPause={handlePauseAudio}
              onResume={handleResumeAudio}
              error={audioError}
              isDark={false}
              size="lg"
            />
            <span className="text-sm text-gray-500">Listen to my intro</span>
          </div>
        )}
        {audioError && audioState === 'error' && (
          <p className="text-xs text-red-500 mt-2">{audioError}</p>
        )}
      </div>
    </div>
  );
};
