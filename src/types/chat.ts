export type AudioState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  audioUrl?: string;
  audioState?: AudioState;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error?: string;
}
