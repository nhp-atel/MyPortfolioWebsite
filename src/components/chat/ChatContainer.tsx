'use client';

import React, { useEffect, useRef } from 'react';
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
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="text-center space-y-2">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-lg">Start a conversation!</p>
            <p className="text-sm">Ask about my experience, projects, or anything else.</p>
          </div>
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} onAudioToggle={onAudioToggle} />
          ))}
          {isLoading && <ThinkingIndicator />}
        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
};
