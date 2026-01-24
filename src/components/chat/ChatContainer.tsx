'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Message } from '@/types/chat';
import { ChatBubble } from './ChatBubble';
import { ThinkingIndicator } from './ThinkingIndicator';

interface ChatContainerProps {
  messages: Message[];
  isLoading: boolean;
  onAudioToggle?: (messageId: string, isPlaying: boolean) => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({ messages, isLoading, onAudioToggle }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-styled">
      <AnimatePresence mode="wait">
        {messages.length === 0 ? (
          <motion.div
            key="empty"
            className="flex items-center justify-center h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center space-y-4">
              {/* Animated chat bubble icon */}
              <motion.div
                className="relative mx-auto w-24 h-24"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Floating bubbles effect */}
                <motion.div
                  className="absolute top-0 left-2 w-4 h-4 rounded-full bg-primary-200"
                  animate={{ y: [0, -10, 0], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="absolute top-4 right-0 w-3 h-3 rounded-full bg-accent-200"
                  animate={{ y: [0, -8, 0], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                />
                <motion.div
                  className="absolute bottom-4 left-0 w-2 h-2 rounded-full bg-primary-300"
                  animate={{ y: [0, -6, 0], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                />

                {/* Main chat icon */}
                <motion.svg
                  className="w-16 h-16 mx-auto mt-4 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </motion.svg>
              </motion.div>

              <motion.div
                className="space-y-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <p className="text-lg font-medium text-gray-600">Start a conversation!</p>
                <p className="text-sm text-gray-400 max-w-xs mx-auto">
                  Ask about my <span className="gradient-text font-medium">experience</span>, <span className="gradient-text font-medium">projects</span>, or anything else.
                </p>
              </motion.div>

              {/* Suggested prompts */}
              <motion.div
                className="flex flex-wrap justify-center gap-2 pt-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                {['Tell me about yourself', 'Your best project?', 'Skills & experience'].map((prompt, i) => (
                  <motion.span
                    key={prompt}
                    className="px-3 py-1.5 text-xs text-gray-500 bg-gray-100/80 rounded-full cursor-pointer hover:bg-primary-50 hover:text-primary-600 transition-colors"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                  >
                    {prompt}
                  </motion.span>
                ))}
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="messages"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} onAudioToggle={onAudioToggle} />
            ))}
            <AnimatePresence>
              {isLoading && <ThinkingIndicator />}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
};
