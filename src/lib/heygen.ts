/**
 * HeyGen API Client Library
 * Handles video generation with talking avatars
 */

const HEYGEN_API_BASE_URL = 'https://api.heygen.com';

// Avatar and voice can be customized via environment variables
// To find your avatar ID, run: npx tsx scripts/list-heygen-avatars.ts
// To find voice IDs, run: npx tsx scripts/list-heygen-voices.ts
const DEFAULT_AVATAR_ID = process.env.HEYGEN_AVATAR_ID || 'Abigail_standing_office_front';
const DEFAULT_VOICE_ID = process.env.HEYGEN_VOICE_ID || '16a09e4706f74997ba4ed05ea11470f6';
// Set to true if using a talking photo instead of a standard avatar
const USE_TALKING_PHOTO = process.env.HEYGEN_USE_TALKING_PHOTO === 'true';

export interface HeyGenVideoInput {
  character: {
    type: 'avatar' | 'talking_photo';
    avatar_id?: string;
    talking_photo_id?: string;
    scale?: number;
    offset?: { x: number; y: number };
  };
  voice: {
    type: 'text' | 'audio';
    voice_id?: string;
    input_text?: string;
    speed?: number;
    pitch?: number;
  };
  background?: {
    type: 'color' | 'image' | 'video';
    value?: string;
    url?: string;
  };
}

export interface HeyGenGenerateVideoRequest {
  video_inputs: HeyGenVideoInput[];
  title?: string;
  caption?: boolean;
  callback_id?: string;
  dimension?: {
    width: number;
    height: number;
  };
}

export interface HeyGenGenerateVideoResponse {
  error: any | null;
  data: {
    video_id: string;
  };
}

export interface HeyGenVideoStatus {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  video_url?: string;
  video_url_caption?: string;
  thumbnail_url?: string;
  duration?: number;
  gif_url?: string;
  error?: {
    code: string;
    message: string;
  };
}

export interface HeyGenVideoStatusResponse {
  error: any | null;
  data: HeyGenVideoStatus;
}

/**
 * Get HeyGen API client with authentication
 */
export function getHeyGenClient() {
  const apiKey = process.env.HEYGEN_API_KEY;

  if (!apiKey) {
    throw new Error('HEYGEN_API_KEY is not set in environment variables');
  }

  return {
    apiKey,
    baseUrl: HEYGEN_API_BASE_URL,
  };
}

/**
 * Generate a talking avatar video from text
 * @param text - The text for the avatar to speak
 * @param options - Optional configuration (avatar_id, voice_id, etc.)
 * @returns Video ID for status checking
 */
export async function generateVideo(
  text: string,
  options?: {
    avatarId?: string;
    voiceId?: string;
    title?: string;
    backgroundColor?: string;
  }
): Promise<string> {
  const client = getHeyGenClient();

  const avatarId = options?.avatarId || DEFAULT_AVATAR_ID;
  const useTalkingPhoto = USE_TALKING_PHOTO;

  const request: HeyGenGenerateVideoRequest = {
    video_inputs: [
      {
        character: useTalkingPhoto
          ? {
              type: 'talking_photo',
              talking_photo_id: avatarId,
            }
          : {
              type: 'avatar',
              avatar_id: avatarId,
              scale: 1,
              offset: { x: 0, y: 0 },
            },
        voice: {
          type: 'text',
          voice_id: options?.voiceId || DEFAULT_VOICE_ID,
          input_text: text,
          speed: 1,
        },
        background: {
          type: 'color',
          value: options?.backgroundColor || '#FFFFFF',
        },
      },
    ],
    title: options?.title || 'Portfolio Avatar Video',
    caption: false,
    // Use lower resolution for free/trial accounts
    dimension: {
      width: 480,
      height: 270,
    },
  };

  const response = await fetch(`${client.baseUrl}/v2/video/generate`, {
    method: 'POST',
    headers: {
      'x-api-key': client.apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `HeyGen API error: ${response.status} - ${
        errorData.message || response.statusText
      }`
    );
  }

  const result: HeyGenGenerateVideoResponse = await response.json();

  if (result.error) {
    throw new Error(`HeyGen API error: ${JSON.stringify(result.error)}`);
  }

  return result.data.video_id;
}

/**
 * Check the status of a video generation
 * @param videoId - The video ID returned from generateVideo
 * @returns Video status and URL when completed
 */
export async function getVideoStatus(
  videoId: string
): Promise<HeyGenVideoStatus> {
  const client = getHeyGenClient();

  const response = await fetch(
    `${client.baseUrl}/v1/video_status.get?video_id=${videoId}`,
    {
      method: 'GET',
      headers: {
        'x-api-key': client.apiKey,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `HeyGen API error: ${response.status} - ${
        errorData.message || response.statusText
      }`
    );
  }

  const result: HeyGenVideoStatusResponse = await response.json();

  if (result.error) {
    throw new Error(`HeyGen API error: ${JSON.stringify(result.error)}`);
  }

  return result.data;
}

/**
 * Poll for video completion
 * @param videoId - The video ID to poll
 * @param maxAttempts - Maximum number of polling attempts (default: 60)
 * @param intervalMs - Time between polls in milliseconds (default: 5000)
 * @returns Video URL when completed
 */
export async function waitForVideoCompletion(
  videoId: string,
  maxAttempts: number = 60,
  intervalMs: number = 5000
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const status = await getVideoStatus(videoId);

    if (status.status === 'completed' && status.video_url) {
      return status.video_url;
    }

    if (status.status === 'failed') {
      throw new Error(
        `Video generation failed: ${
          status.error?.message || 'Unknown error'
        }`
      );
    }

    // Wait before next poll
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error(
    `Video generation timeout after ${(maxAttempts * intervalMs) / 1000} seconds`
  );
}

/**
 * List available avatars
 * @returns Array of avatar objects
 */
export async function listAvatars(): Promise<any[]> {
  const client = getHeyGenClient();

  const response = await fetch(`${client.baseUrl}/v2/avatars`, {
    method: 'GET',
    headers: {
      'x-api-key': client.apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to list avatars: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data?.avatars || [];
}

/**
 * List available voices
 * @returns Array of voice objects
 */
export async function listVoices(): Promise<any[]> {
  const client = getHeyGenClient();

  const response = await fetch(`${client.baseUrl}/v2/voices`, {
    method: 'GET',
    headers: {
      'x-api-key': client.apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to list voices: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data?.voices || [];
}
