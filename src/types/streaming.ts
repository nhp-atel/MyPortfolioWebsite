/**
 * HeyGen Streaming Avatar Types
 *
 * Type definitions for the streaming avatar functionality.
 */

export type StreamingStatus =
  | 'idle'
  | 'initializing'
  | 'connecting'
  | 'ready'
  | 'speaking'
  | 'error';

export type QualityLevel = 'high' | 'medium' | 'low';

export interface StreamingSessionConfig {
  talkingPhotoId?: string;
  avatarId?: string;
  voiceId?: string;
  quality?: QualityLevel;
  language?: string;
}

export interface StreamingSessionInfo {
  sessionId: string;
  status: StreamingStatus;
  startedAt?: Date;
  error?: Error;
}

export interface StreamingAvatarState {
  status: StreamingStatus;
  sessionId: string | null;
  mediaStream: MediaStream | null;
  error: Error | null;
  isInitialized: boolean;
  isSpeaking: boolean;
}

export interface SessionTokenResponse {
  token: string;
  expiresAt: number;
}

export interface StreamingAvatarEvent {
  type:
    | 'STREAM_READY'
    | 'STREAM_DISCONNECTED'
    | 'AVATAR_START_TALKING'
    | 'AVATAR_STOP_TALKING'
    | 'AVATAR_START_LISTENING'
    | 'AVATAR_STOP_LISTENING'
    | 'USER_START'
    | 'USER_STOP'
    | 'USER_TALKING_MESSAGE';
  detail?: any;
}
