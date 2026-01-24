'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Message } from '@/types/chat';
import { Card } from '@/components/ui/Card';
import { ChatContainer } from './ChatContainer';
import { ChatInput } from './ChatInput';
import { useStreamingAvatar } from '@/lib/streaming/useStreamingAvatar';
import Image from 'next/image';

interface ChatInterfaceProps {
  onClose?: () => void;
  onVideoGenerated?: (videoUrl: string | null) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onClose,
  onVideoGenerated
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const [avatarStreamingEnabled, setAvatarStreamingEnabled] = useState(false);

  // Streaming avatar hook
  const streamingEnabled = process.env.NEXT_PUBLIC_HEYGEN_STREAMING_ENABLED === 'true';
  const { state, initializeSession, speak, stopSession, videoRef } = useStreamingAvatar({
    talkingPhotoId: process.env.NEXT_PUBLIC_HEYGEN_TALKING_PHOTO_ID,
    voiceId: process.env.NEXT_PUBLIC_HEYGEN_VOICE_ID,
  });

  // Initialize/stop streaming session when toggle changes
  useEffect(() => {
    if (avatarStreamingEnabled && streamingEnabled && state.status === 'idle') {
      initializeSession().catch((error) => {
        console.error('Failed to initialize streaming session:', error);
        setAvatarStreamingEnabled(false);
      });
    } else if (!avatarStreamingEnabled && state.status !== 'idle') {
      stopSession();
    }
  }, [avatarStreamingEnabled, streamingEnabled, state.status, initializeSession, stopSession]);

  const handleAudioToggle = (messageId: string, isPlaying: boolean) => {
    if (isPlaying) {
      // Pause currently playing audio if different message
      if (currentlyPlayingId && currentlyPlayingId !== messageId) {
        window.dispatchEvent(new Event('audio-playing'));
      }
      setCurrentlyPlayingId(messageId);
    } else {
      if (currentlyPlayingId === messageId) {
        setCurrentlyPlayingId(null);
      }
    }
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

  // Generate video in background without blocking chat
  const generateVideoInBackground = async (text: string) => {
    try {
      // Limit text length for video generation
      const truncatedText = text.slice(0, 500);

      const response = await fetch('/api/video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: truncatedText }),
      });

      if (!response.ok) {
        throw new Error('Video generation failed');
      }

      const data = await response.json();

      if (data.videoUrl && onVideoGenerated) {
        onVideoGenerated(data.videoUrl);
      } else if (data.videoId && onVideoGenerated) {
        const videoUrl = await pollForVideoUrl(data.videoId);
        onVideoGenerated(videoUrl);
      }
    } catch (error) {
      console.error('Background video generation error:', error);
      // Gracefully fail - don't disrupt chat experience
    }
  };

  const handleSendMessage = async (content: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Prepare conversation history (last 5 messages)
      const conversationHistory = messages.slice(-5).map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      }));

      // Call streaming API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          conversationHistory
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      let assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter(line => line.trim() !== '');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'chunk' && data.content) {
                assistantMessage.content += data.content;
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === assistantMessage.id
                      ? { ...assistantMessage }
                      : msg
                  )
                );
              } else if (data.type === 'error') {
                console.error('Streaming error:', data.error);
              }
            }
          }
        }
      }

      // Speak through streaming avatar if enabled
      if (avatarStreamingEnabled && state.status === 'ready' && assistantMessage.content) {
        try {
          await speak(assistantMessage.content);
        } catch (error) {
          console.error('Failed to speak through avatar:', error);
        }
      }

      // Generate video from assistant's response (in background, non-blocking)
      if (assistantMessage.content && onVideoGenerated && !avatarStreamingEnabled) {
        generateVideoInBackground(assistantMessage.content);
      }
    } catch (error) {
      console.error('Chat error:', error);

      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <Card
            variant="glass"
            className={`w-full ${avatarStreamingEnabled ? 'max-w-6xl' : 'max-w-4xl'} h-[80vh] flex flex-col overflow-hidden`}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/20">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-gray-900">Chat</h2>

                {/* Live Avatar Toggle */}
                {streamingEnabled && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={avatarStreamingEnabled}
                      onChange={(e) => setAvatarStreamingEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300/50 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-primary-500 peer-checked:to-accent-500"></div>
                    <span className="text-sm font-medium text-gray-700">
                      Live Avatar
                    </span>
                    {state.isSpeaking && (
                      <motion.div
                        className="flex gap-0.5 items-end h-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-1 bg-accent-500 rounded-full"
                            animate={{ height: ['30%', '100%', '30%'] }}
                            transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }}
                          />
                        ))}
                      </motion.div>
                    )}
                  </label>
                )}
              </div>

              {onClose && (
                <motion.button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>
              )}
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Chat Section */}
              <div className={`flex flex-col flex-1 ${avatarStreamingEnabled ? 'border-r border-white/20' : ''}`}>
                {/* Chat Container */}
                <ChatContainer messages={messages} isLoading={isLoading} onAudioToggle={handleAudioToggle} />

                {/* Input */}
                <ChatInput onSend={handleSendMessage} disabled={isLoading} />
              </div>

              {/* Avatar Sidebar */}
              <AnimatePresence>
                {avatarStreamingEnabled && (
                  <motion.div
                    className="w-80 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-50/80 to-primary-50/50"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 320, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  >
                    <motion.div
                      className="relative"
                      animate={state.status === 'idle' || state.status === 'ready' ? { y: [0, -6, 0] } : {}}
                      transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                    >
                      {/* Gradient border effect */}
                      <motion.div
                        className={`absolute inset-0 bg-gradient-to-r ${state.isSpeaking ? 'from-accent-400 to-purple-500' : 'from-primary-500 to-accent-500'} rounded-full blur-xl`}
                        animate={{
                          opacity: [0.4, 0.7, 0.4],
                          scale: state.isSpeaking ? [1, 1.1, 1] : 1,
                        }}
                        transition={{ duration: state.isSpeaking ? 1 : 2, repeat: Infinity }}
                      />

                      {/* Video container */}
                      <div className={`relative w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-xl ${state.isSpeaking ? 'shadow-accent-300/50' : ''}`}>
                        {state.isInitialized ? (
                          <video
                            ref={videoRef}
                            className="absolute inset-0 w-full h-full object-cover"
                            autoPlay
                            playsInline
                            muted={false}
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-100 to-accent-100">
                            {state.status === 'initializing' || state.status === 'connecting' ? (
                              <div className="flex flex-col items-center gap-2">
                                <motion.div
                                  className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full"
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                />
                                <motion.p
                                  className="text-xs text-gray-600 font-medium"
                                  animate={{ opacity: [0.5, 1, 0.5] }}
                                  transition={{ duration: 1.5, repeat: Infinity }}
                                >
                                  {state.status === 'initializing' ? 'Initializing...' : 'Connecting...'}
                                </motion.p>
                              </div>
                            ) : (
                              <Image
                                src="/avatar.png"
                                alt="Avatar"
                                fill
                                className="object-cover"
                              />
                            )}
                          </div>
                        )}

                        {/* Speaking indicator */}
                        <AnimatePresence>
                          {state.isSpeaking && (
                            <motion.div
                              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                            >
                              <div className="flex gap-1 items-end h-5">
                                {[0, 1, 2, 3, 4].map((i) => (
                                  <motion.div
                                    key={i}
                                    className="w-1 bg-white rounded-full"
                                    animate={{ height: ['30%', '100%', '30%'] }}
                                    transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                                  />
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>

                    {/* Status text */}
                    <motion.p
                      className="mt-4 text-sm text-gray-600 text-center"
                      key={state.status}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {state.status === 'idle' && 'Starting session...'}
                      {state.status === 'initializing' && 'Initializing avatar...'}
                      {state.status === 'connecting' && 'Connecting...'}
                      {state.status === 'ready' && (
                        <span className="text-green-600 font-medium">Ready to speak</span>
                      )}
                      {state.status === 'speaking' && (
                        <span className="text-accent-600 font-medium">Speaking...</span>
                      )}
                      {state.status === 'error' && (
                        <span className="text-red-500">Connection error</span>
                      )}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
