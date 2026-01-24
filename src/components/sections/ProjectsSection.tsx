'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Project } from '@/types/profile';
import { AudioControls } from '@/components/chat/AudioControls';
import { AudioState } from '@/types/chat';

interface ProjectsSectionProps {
  projects?: Project[];
}

interface ProjectCardProps {
  project: Project;
  currentlyPlayingId: string | null;
  onAudioToggle: (id: string, isPlaying: boolean) => void;
  index: number;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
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
  const cardId = `proj-${project.name.replace(/\s+/g, '-')}`;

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

      // Combine name, description, and highlights for TTS
      let fullText = `${project.name}. ${project.description}. Built with ${project.tech.join(', ')}.`;
      if (project.highlights && project.highlights.length > 0) {
        fullText += ' Key highlights: ' + project.highlights.join('. ');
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
      className="relative p-6 bg-white rounded-xl shadow-soft-md hover:shadow-colored-accent transition-all duration-300 group"
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 50, scale: 0.95 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
      whileHover={{ y: -6 }}
    >
      {/* Gradient glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-accent-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Top accent gradient */}
      <motion.div
        className="absolute top-0 left-6 right-6 h-1 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
      />

      <div className="relative space-y-4 pt-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-accent-700 transition-colors">
              {project.name}
            </h3>
            {project.url && (
              <motion.a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1 mt-1"
                whileHover={{ x: 3 }}
              >
                View Project
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </motion.a>
            )}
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

        <p className="text-gray-700">{project.description}</p>

        {/* Tech Stack */}
        <div className="flex flex-wrap gap-2">
          {project.tech.map((tech, idx) => (
            <motion.span
              key={idx}
              className="px-3 py-1 text-xs font-medium text-primary-700 bg-primary-50 rounded-full hover:bg-primary-100 transition-colors cursor-default"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, delay: index * 0.1 + 0.3 + idx * 0.05 }}
              whileHover={{ scale: 1.05, y: -2 }}
            >
              {tech}
            </motion.span>
          ))}
        </div>

        {/* Highlights */}
        {project.highlights && project.highlights.length > 0 && (
          <ul className="space-y-2 mt-4">
            {project.highlights.map((highlight, idx) => (
              <motion.li
                key={idx}
                className="flex items-start gap-2 text-sm text-gray-600"
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 + 0.4 + idx * 0.05 }}
              >
                <svg className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>{highlight}</span>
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

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ projects }) => {
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const handleAudioToggle = (id: string, isPlaying: boolean) => {
    setCurrentlyPlayingId(isPlaying ? id : null);
  };

  // Handle case where projects might be undefined
  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Featured Projects
          </h2>
          <p className="text-lg text-gray-600">
            Recent work showcasing my skills and experience
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <ProjectCard
              key={index}
              project={project}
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
