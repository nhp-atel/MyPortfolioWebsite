'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { StreamingVideoPlayer } from '@/components/video/StreamingVideoPlayer';

interface AvatarSectionProps {
  name: string;
  title: string;
  tagline: string;
  summary?: string;
  avatarUrl?: string;
  videoUrl?: string | null;
  onVideoUrlChange?: (url: string | null) => void;
}

// Animation variants for staggered entrance
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 12,
    },
  },
};

const avatarVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 15,
      duration: 0.6,
    },
  },
};

export const AvatarSection: React.FC<AvatarSectionProps> = ({
  name,
  title,
  tagline,
  summary,
  avatarUrl = '/avatar.png',
  videoUrl,
  onVideoUrlChange,
}) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [videoError, setVideoError] = useState<string | undefined>();
  const [shouldAutoStart, setShouldAutoStart] = useState(false);

  // Combine all text for streaming
  const fullText = summary ? `Hi, I'm ${name}, ${title}. ${tagline}. ${summary}` : '';

  const handlePlayIntro = () => {
    if (!summary) return;
    setShouldAutoStart(true);
  };

  const handleSessionStart = () => {
    setIsStreaming(true);
    setVideoError(undefined);
  };

  const handleSessionEnd = () => {
    setIsStreaming(false);
    setShouldAutoStart(false);
  };

  const handleVideoError = (error: Error) => {
    console.error('Video error:', error);
    setVideoError(error.message);
    setIsStreaming(false);
  };

  return (
    <motion.div
      className="flex flex-col items-center text-center space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Streaming Video Player */}
      <motion.div variants={avatarVariants}>
        <StreamingVideoPlayer
          text={fullText}
          fallbackImage={avatarUrl}
          fallbackAlt={`${name}'s avatar`}
          autoStart={shouldAutoStart}
          onSessionStart={handleSessionStart}
          onSessionEnd={handleSessionEnd}
          onError={handleVideoError}
        />
      </motion.div>

      {/* Name and Title */}
      <div className="space-y-3">
        <motion.h1
          className="text-4xl md:text-5xl font-bold text-gray-900"
          variants={itemVariants}
        >
          {name}
        </motion.h1>
        <motion.p
          className="text-xl md:text-2xl text-gray-600 font-medium"
          variants={itemVariants}
        >
          {title}
        </motion.p>
        <motion.p
          className="text-base md:text-lg text-gray-500 max-w-2xl"
          variants={itemVariants}
        >
          {tagline}
        </motion.p>

        {/* Video Intro Button */}
        {summary && !shouldAutoStart && (
          <motion.div
            className="flex flex-col items-center gap-2 mt-4"
            variants={itemVariants}
          >
            <motion.button
              onClick={handlePlayIntro}
              disabled={isStreaming}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-full
                bg-gradient-to-r from-primary-500 to-accent-500
                text-white font-medium shadow-lg
                hover:shadow-xl
                transition-all duration-300
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
              </motion.svg>
              <span>Watch my intro</span>
              <span className="ml-1 px-2 py-0.5 text-xs bg-white/20 rounded-full animate-pulse">
                Live
              </span>
            </motion.button>
            {videoError && (
              <motion.p
                className="text-xs text-red-500 mt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {videoError}
              </motion.p>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
