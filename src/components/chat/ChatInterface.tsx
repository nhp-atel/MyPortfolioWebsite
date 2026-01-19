'use client';

import React, { useState } from 'react';
import { Message } from '@/types/chat';
import { Card } from '@/components/ui/Card';
import { ChatContainer } from './ChatContainer';
import { ChatInput } from './ChatInput';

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

      // Generate video from assistant's response (in background, non-blocking)
      if (assistantMessage.content && onVideoGenerated) {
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Chat</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Chat Container */}
        <ChatContainer messages={messages} isLoading={isLoading} onAudioToggle={handleAudioToggle} />

        {/* Input */}
        <ChatInput onSend={handleSendMessage} disabled={isLoading} />
      </Card>
    </div>
  );
};
