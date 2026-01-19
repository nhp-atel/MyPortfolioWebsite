'use client';

import React, { useState } from 'react';
import { VideoPlayer } from '@/components/video/VideoPlayer';

interface AvatarSectionProps {
  name: string;
  title: string;
  tagline: string;
  summary?: string;
  avatarUrl?: string;
  videoUrl?: string | null;
  onVideoUrlChange?: (url: string | null) => void;
}

export const AvatarSection: React.FC<AvatarSectionProps> = ({
  name,
  title,
  tagline,
  summary,
  avatarUrl = '/avatar.png',
  videoUrl,
  onVideoUrlChange,
}) => {
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | undefined>();

  const handlePlayIntro = async () => {
    if (!summary) return;

    try {
      setIsGeneratingVideo(true);
      setVideoError(undefined);

      // Combine all text for video generation
      const fullText = `Hi, I'm ${name}, ${title}. ${tagline}. ${summary}`;

      // Generate video from API
      const response = await fetch('/api/video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: fullText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate video');
      }

      const data = await response.json();

      if (data.videoUrl) {
        onVideoUrlChange?.(data.videoUrl);
      } else {
        throw new Error('No video URL returned');
      }
    } catch (error) {
      console.error('Video generation error:', error);
      setVideoError(
        error instanceof Error ? error.message : 'Failed to generate video'
      );
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleVideoError = (error: Error) => {
    console.error('Video playback error:', error);
    setVideoError(error.message);
  };

  const handleVideoEnded = () => {
    // Optionally reset to static image after video ends
    onVideoUrlChange?.(null);
  };
  return (
    <div className="flex flex-col items-center text-center space-y-6">
      {/* Video Player (replaces static avatar when video is playing) */}
      <VideoPlayer
        videoUrl={videoUrl}
        isLoading={isGeneratingVideo}
        fallbackImage={avatarUrl}
        fallbackAlt={`${name}'s avatar`}
        onError={handleVideoError}
        onEnded={handleVideoEnded}
      />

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

        {/* Video Intro Button */}
        {summary && (
          <div className="flex flex-col items-center gap-2 mt-4">
            <button
              onClick={handlePlayIntro}
              disabled={isGeneratingVideo}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-full
                bg-gradient-to-r from-primary-500 to-accent-500
                text-white font-medium shadow-lg
                hover:shadow-xl hover:scale-105
                active:scale-95
                transition-all duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
                disabled:hover:scale-100
              `}
            >
              {isGeneratingVideo ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Generating video...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                  </svg>
                  <span>Watch my intro</span>
                </>
              )}
            </button>
            {videoError && (
              <p className="text-xs text-red-500 mt-2">{videoError}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
