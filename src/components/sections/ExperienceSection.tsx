'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Experience } from '@/types/profile';
import { AudioControls } from '@/components/chat/AudioControls';
import { AudioState } from '@/types/chat';

interface ExperienceSectionProps {
  experiences: Experience[];
}

interface ExperienceCardProps {
  experience: Experience;
  currentlyPlayingId: string | null;
  onAudioToggle: (id: string, isPlaying: boolean) => void;
  index: number;
}

const ExperienceCard: React.FC<ExperienceCardProps> = ({
  experience,
  currentlyPlayingId,
  onAudioToggle,
  index,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-50px' });
  const [audioState, setAudioState] = useState<AudioState>('idle');
  const [audioError, setAudioError] = useState<string | undefined>();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const cardId = `exp-${experience.company.replace(/\s+/g, '-')}`;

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

  // Pause when another card starts playing
  useEffect(() => {
    if (currentlyPlayingId && currentlyPlayingId !== cardId && audioState === 'playing') {
      if (audioRef.current) {
        audioRef.current.pause();
        setAudioState('paused');
      }
    }
  }, [currentlyPlayingId, cardId, audioState]);

  const handlePlayAudio = async () => {
    try {
      setAudioState('loading');
      setAudioError(undefined);

      // Combine role and achievements for TTS
      let fullText = `${experience.role} at ${experience.company}, ${experience.duration}. ${experience.description}`;
      if (experience.achievements && experience.achievements.length > 0) {
        fullText += '. Key achievements: ' + experience.achievements.join('. ');
      }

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

      audio.onplay = () => {
        setAudioState('playing');
        onAudioToggle(cardId, true);
      };

      audio.onpause = () => {
        if (audioState !== 'idle') {
          setAudioState('paused');
        }
      };

      audio.onended = () => {
        setAudioState('idle');
        onAudioToggle(cardId, false);
      };

      audio.onerror = () => {
        setAudioState('error');
        setAudioError('Playback failed');
        onAudioToggle(cardId, false);
      };

      await audio.play();
    } catch (error) {
      console.error('Audio generation error:', error);
      setAudioState('error');
      setAudioError(error instanceof Error ? error.message : 'Failed to generate audio');
      onAudioToggle(cardId, false);
    }
  };

  const handlePauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setAudioState('paused');
      onAudioToggle(cardId, false);
    }
  };

  const handleResumeAudio = async () => {
    if (audioRef.current) {
      try {
        await audioRef.current.play();
        setAudioState('playing');
        onAudioToggle(cardId, true);
      } catch (error) {
        console.error('Resume error:', error);
        setAudioState('error');
        setAudioError('Failed to resume playback');
      }
    }
  };

  return (
    <motion.div
      ref={cardRef}
      className="relative p-6 bg-white rounded-xl shadow-soft-md hover:shadow-colored-primary transition-all duration-300 group"
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
    >
      {/* Gradient border effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300" />

      {/* Left accent bar */}
      <motion.div
        className="absolute left-0 top-6 bottom-6 w-1 bg-gradient-to-b from-primary-500 to-accent-500 rounded-full"
        initial={{ scaleY: 0 }}
        animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 + 0.3 }}
      />

      <div className="relative space-y-3 pl-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-700 transition-colors">
              {experience.role}
            </h3>
            <p className="text-md text-primary-600 font-medium">{experience.company}</p>
            <p className="text-sm text-gray-500">{experience.duration}</p>
          </div>
          <AudioControls
            audioState={audioState}
            onPlay={handlePlayAudio}
            onPause={handlePauseAudio}
            onResume={handleResumeAudio}
            error={audioError}
            isDark={false}
            size="md"
          />
        </div>

        <p className="text-gray-700">{experience.description}</p>

        {experience.achievements && experience.achievements.length > 0 && (
          <ul className="space-y-2 mt-4">
            {experience.achievements.map((achievement, idx) => (
              <motion.li
                key={idx}
                className="flex items-start gap-2 text-sm text-gray-600"
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 + 0.4 + idx * 0.05 }}
              >
                <svg className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{achievement}</span>
              </motion.li>
            ))}
          </ul>
        )}

        {audioError && audioState === 'error' && (
          <p className="text-xs text-red-500 mt-2">{audioError}</p>
        )}
      </div>
    </motion.div>
  );
};

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ experiences }) => {
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const handleAudioToggle = (id: string, isPlaying: boolean) => {
    setCurrentlyPlayingId(isPlaying ? id : null);
  };

  // Handle case where experiences might be undefined
  if (!experiences || experiences.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Experience
          </h2>
          <p className="text-lg text-gray-600">
            My professional journey and key achievements
          </p>
        </motion.div>

        <div className="space-y-6">
          {experiences.map((experience, index) => (
            <ExperienceCard
              key={index}
              experience={experience}
              currentlyPlayingId={currentlyPlayingId}
              onAudioToggle={handleAudioToggle}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
