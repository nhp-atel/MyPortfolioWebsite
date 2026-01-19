import React from 'react';
import { AudioState } from '@/types/chat';

interface AudioControlsProps {
  audioState: AudioState;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  error?: string;
  isDark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const AudioControls: React.FC<AudioControlsProps> = ({
  audioState,
  onPlay,
  onPause,
  onResume,
  error,
  isDark = false,
  size = 'sm'
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const iconSize = sizeClasses[size];
  const colorClass = isDark ? 'text-primary-100 hover:text-white' : 'text-gray-500 hover:text-gray-700';

  const handleClick = () => {
    if (audioState === 'idle' || audioState === 'error') {
      onPlay();
    } else if (audioState === 'playing') {
      onPause();
    } else if (audioState === 'paused') {
      onResume();
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={audioState === 'loading'}
      className={`${colorClass} transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
      title={
        error
          ? `Error: ${error}. Click to retry.`
          : audioState === 'loading'
          ? 'Generating audio...'
          : audioState === 'playing'
          ? 'Pause audio'
          : audioState === 'paused'
          ? 'Resume audio'
          : 'Play audio'
      }
    >
      {audioState === 'loading' ? (
        <svg
          className={`${iconSize} animate-spin`}
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : audioState === 'error' ? (
        <svg
          className={iconSize}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ) : audioState === 'playing' ? (
        <svg
          className={iconSize}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ) : (
        <svg
          className={iconSize}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      )}
    </button>
  );
};
