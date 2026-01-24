'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import StreamingAvatar, {
  AvatarQuality,
  StreamingEvents,
  TaskType,
  VoiceEmotion,
} from '@heygen/streaming-avatar';
import type {
  StreamingAvatarState,
  StreamingSessionConfig,
  SessionTokenResponse,
} from '@/types/streaming';

/**
 * Custom hook for HeyGen Streaming Avatar
 *
 * Manages the complete lifecycle of a streaming avatar session:
 * - Token fetching and renewal
 * - SDK initialization and cleanup
 * - WebRTC stream handling
 * - Session state management
 * - Event handling (STREAM_READY, AVATAR_START_TALKING, etc.)
 *
 * @param config - Session configuration (avatar/talking photo, voice, quality)
 * @returns State, methods, and video ref for the streaming avatar
 */
export function useStreamingAvatar(config: StreamingSessionConfig = {}) {
  const [state, setState] = useState<StreamingAvatarState>({
    status: 'idle',
    sessionId: null,
    mediaStream: null,
    error: null,
    isInitialized: false,
    isSpeaking: false,
  });

  const avatarRef = useRef<StreamingAvatar | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionIdRef = useRef<string | null>(null);

  /**
   * Update state immutably
   */
  const updateState = useCallback((updates: Partial<StreamingAvatarState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  /**
   * Cleanup existing SDK instance and media streams
   */
  const cleanupExistingSession = useCallback(async () => {
    console.log('[Streaming] Cleaning up existing session...');

    // Stop existing avatar session
    if (avatarRef.current) {
      try {
        await avatarRef.current.stopAvatar();
        console.log('[Streaming] Stopped existing avatar');
      } catch (err) {
        console.log('[Streaming] No active avatar to stop (expected for new sessions)');
      }
      avatarRef.current = null;
    }

    // Stop media tracks
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach((track) => {
        track.stop();
        console.log(`[Streaming] Stopped track: ${track.kind} (${track.label})`);
      });
    }

    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    sessionIdRef.current = null;
  }, [state.mediaStream]);

  /**
   * Fetch session token from backend API
   */
  const fetchSessionToken = async (): Promise<SessionTokenResponse> => {
    console.log('[Streaming] Fetching new session token...');
    try {
      const response = await fetch('/api/streaming/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('[Streaming] Token fetch failed:', error);
        throw new Error(error.error || 'Failed to fetch session token');
      }

      const tokenData = await response.json();
      console.log('[Streaming] Token fetched successfully');
      return tokenData;
    } catch (error: any) {
      console.error('[Streaming] Token fetch error:', error);
      throw new Error(`Token fetch failed: ${error.message}`);
    }
  };

  /**
   * Setup event listeners on the SDK instance
   */
  const setupEventListeners = useCallback((avatar: StreamingAvatar) => {
    console.log('[Streaming] Setting up event listeners...');

    avatar.on(StreamingEvents.STREAM_READY, (event) => {
      console.log('[Streaming] STREAM_READY event received');

      if (event.detail) {
        const stream = event.detail as MediaStream;

        // Log MediaStream track details
        const tracks = stream.getTracks();
        console.log(`[Streaming] MediaStream has ${tracks.length} track(s):`);
        tracks.forEach((track, i) => {
          console.log(`[Streaming]   Track ${i + 1}: kind=${track.kind}, enabled=${track.enabled}, readyState=${track.readyState}, label=${track.label}`);
        });

        if (videoRef.current) {
          console.log('[Streaming] Attaching MediaStream to video element...');
          videoRef.current.srcObject = stream;

          // Add video element event handlers for debugging
          videoRef.current.onloadedmetadata = () => {
            console.log('[Streaming] Video metadata loaded:', {
              videoWidth: videoRef.current?.videoWidth,
              videoHeight: videoRef.current?.videoHeight,
              duration: videoRef.current?.duration,
            });
          };

          videoRef.current.onplaying = () => {
            console.log('[Streaming] Video is now playing');
          };

          videoRef.current.onerror = (e) => {
            console.error('[Streaming] Video element error:', e);
          };

          // Attempt to play with autoplay policy handling
          videoRef.current.play()
            .then(() => {
              console.log('[Streaming] Video playback started successfully');
            })
            .catch((err) => {
              console.warn('[Streaming] Video autoplay blocked, trying muted playback:', err.message);
              if (videoRef.current) {
                videoRef.current.muted = true;
                videoRef.current.play()
                  .then(() => {
                    console.log('[Streaming] Muted video playback started (user interaction needed for audio)');
                  })
                  .catch((mutedErr) => {
                    console.error('[Streaming] Even muted playback failed:', mutedErr);
                  });
              }
            });

          updateState({
            status: 'ready',
            mediaStream: stream,
            isInitialized: true,
          });
        } else {
          console.error('[Streaming] Video element ref not available!');
        }
      } else {
        console.error('[Streaming] STREAM_READY event missing detail/stream');
      }
    });

    avatar.on(StreamingEvents.STREAM_DISCONNECTED, () => {
      console.log('[Streaming] STREAM_DISCONNECTED event received');
      updateState({
        status: 'idle',
        mediaStream: null,
        isInitialized: false,
      });
    });

    avatar.on(StreamingEvents.AVATAR_START_TALKING, () => {
      console.log('[Streaming] AVATAR_START_TALKING event received');
      updateState({ status: 'speaking', isSpeaking: true });
    });

    avatar.on(StreamingEvents.AVATAR_STOP_TALKING, () => {
      console.log('[Streaming] AVATAR_STOP_TALKING event received');
      updateState({ status: 'ready', isSpeaking: false });
    });

    console.log('[Streaming] Event listeners attached');
  }, [updateState]);

  /**
   * Initialize streaming avatar session
   * IMPORTANT: Always creates a fresh SDK instance with a new token
   * HeyGen tokens are ONE-TIME USE only
   */
  const initializeSession = useCallback(async () => {
    try {
      updateState({ status: 'initializing', error: null });

      // CRITICAL: Always cleanup existing session first
      // HeyGen tokens are one-time use - cannot reuse SDK instance
      await cleanupExistingSession();

      // Fetch fresh session token
      const tokenData = await fetchSessionToken();

      // Always create NEW SDK instance with fresh token
      console.log('[Streaming] Creating new StreamingAvatar SDK instance...');
      avatarRef.current = new StreamingAvatar({
        token: tokenData.token,
      });

      // Attach event listeners to new instance
      setupEventListeners(avatarRef.current);

      updateState({ status: 'connecting' });

      // Build session configuration
      const useTalkingPhoto =
        (process.env.NEXT_PUBLIC_USE_TALKING_PHOTO === 'true' || !!config.talkingPhotoId);

      const voiceId = config.voiceId || process.env.NEXT_PUBLIC_HEYGEN_VOICE_ID || '16a09e4706f74997ba4ed05ea11470f6';

      const talkingPhotoId = config.talkingPhotoId || process.env.NEXT_PUBLIC_HEYGEN_TALKING_PHOTO_ID;
      const avatarId = config.avatarId || process.env.NEXT_PUBLIC_HEYGEN_AVATAR_ID || 'Wayne_20240711';

      const avatarName = useTalkingPhoto && talkingPhotoId ? talkingPhotoId : avatarId;

      const sessionConfig: any = {
        quality: (config.quality?.toUpperCase() || 'HIGH') as AvatarQuality,
        avatarName: avatarName,
        voice: {
          voiceId: voiceId,
        },
        language: config.language || 'en',
      };

      console.log('[Streaming] Creating avatar session with config:', {
        avatarName,
        useTalkingPhoto,
        quality: sessionConfig.quality,
        voiceId: voiceId,
        language: sessionConfig.language,
      });

      const session = await avatarRef.current.createStartAvatar(sessionConfig);

      console.log('[Streaming] Session created successfully:', {
        sessionId: session?.session_id,
        response: session,
      });

      // Store session ID if available
      if (session?.session_id) {
        sessionIdRef.current = session.session_id;
        updateState({
          sessionId: session.session_id,
        });
      }
    } catch (error: any) {
      console.error('[Streaming] Session initialization error:', error);
      console.error('[Streaming] Error details:', {
        message: error.message,
        status: error.status,
        response: error.response,
        stack: error.stack,
      });
      updateState({
        status: 'error',
        error: error,
        isInitialized: false,
      });
      throw error;
    }
  }, [config, updateState, cleanupExistingSession, setupEventListeners]);

  /**
   * Speak text through the avatar
   */
  const speak = useCallback(
    async (text: string) => {
      if (!avatarRef.current || state.status !== 'ready') {
        console.warn('[Streaming] Cannot speak - avatar not ready, status:', state.status);
        throw new Error('Avatar not ready');
      }

      try {
        console.log('[Streaming] Speaking text:', text.substring(0, 50) + (text.length > 50 ? '...' : ''));
        updateState({ status: 'speaking', isSpeaking: true });

        await avatarRef.current.speak({
          text,
          taskType: TaskType.TALK,
        });
      } catch (error: any) {
        console.error('[Streaming] Speak error:', error);
        updateState({ status: 'ready', isSpeaking: false, error });
        throw error;
      }
    },
    [state.status, updateState]
  );

  /**
   * Interrupt current speech
   */
  const interrupt = useCallback(async () => {
    if (!avatarRef.current) {
      console.log('[Streaming] No avatar to interrupt');
      return;
    }

    try {
      console.log('[Streaming] Interrupting avatar...');
      await avatarRef.current.interrupt();
      updateState({ status: 'ready', isSpeaking: false });
    } catch (error: any) {
      console.error('[Streaming] Interrupt error:', error);
      updateState({ error });
    }
  }, [updateState]);

  /**
   * Stop the streaming session
   */
  const stopSession = useCallback(async () => {
    console.log('[Streaming] Stopping session...');

    if (!avatarRef.current) {
      console.log('[Streaming] No active session to stop');
      return;
    }

    try {
      await avatarRef.current.stopAvatar();
      console.log('[Streaming] Avatar stopped');

      // Clean up media stream
      if (state.mediaStream) {
        state.mediaStream.getTracks().forEach((track) => {
          track.stop();
          console.log(`[Streaming] Stopped track: ${track.kind}`);
        });
      }

      // Clean up video element
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      avatarRef.current = null;

      updateState({
        status: 'idle',
        sessionId: null,
        mediaStream: null,
        isInitialized: false,
        isSpeaking: false,
      });

      console.log('[Streaming] Session stopped successfully');
    } catch (error: any) {
      console.error('[Streaming] Stop session error:', error);
      updateState({ error });
    }
  }, [state.mediaStream, updateState]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      console.log('[Streaming] Component unmounting, cleaning up...');
      if (avatarRef.current) {
        avatarRef.current.stopAvatar().catch(console.error);
      }
      if (state.mediaStream) {
        state.mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [state.mediaStream]);

  return {
    state,
    initializeSession,
    speak,
    interrupt,
    stopSession,
    videoRef,
  };
}

export type UseStreamingAvatarReturn = ReturnType<typeof useStreamingAvatar>;
