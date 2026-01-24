import { NextRequest, NextResponse } from 'next/server';
import { generateVideo, getVideoStatus, waitForVideoCompletion } from '@/lib/heygen';

// Use Node.js runtime for longer timeout (video generation takes 2-5 minutes)
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

const QUICK_POLL_ATTEMPTS = 6;
const POLL_INTERVAL_MS = 5000;

/**
 * GET /api/video?videoId=...
 * Check video generation status
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const videoId = searchParams.get('videoId');

    if (!videoId) {
      return NextResponse.json(
        { error: 'videoId is required' },
        { status: 400 }
      );
    }

    const status = await getVideoStatus(videoId);

    return NextResponse.json({
      success: true,
      status: status.status,
      videoUrl: status.video_url || null,
      videoId,
      error: status.error?.message || null,
    });
  } catch (error: any) {
    console.error('Video status error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to get video status',
        success: false,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/video
 * Generate talking avatar video using HeyGen API
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, avatarId, voiceId } = body;

    // Validate input
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required and must be a string' },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        { error: 'Text exceeds maximum length of 5000 characters' },
        { status: 400 }
      );
    }

    // Generate video with HeyGen
    const videoId = await generateVideo(text, {
      avatarId,
      voiceId,
      title: `Portfolio Video - ${new Date().toISOString()}`,
      backgroundColor: '#FFFFFF',
    });

    try {
      // Quick poll to return immediately if the video completes fast
      const videoUrl = await waitForVideoCompletion(
        videoId,
        QUICK_POLL_ATTEMPTS,
        POLL_INTERVAL_MS
      );

      return NextResponse.json({
        success: true,
        videoUrl,
        videoId,
        status: 'completed',
      });
    } catch (pollError: any) {
      const message = pollError?.message || '';
      if (message.includes('timeout')) {
        return NextResponse.json(
          {
            success: true,
            videoId,
            status: 'processing',
            videoUrl: null,
          },
          { status: 202 }
        );
      }
      throw pollError;
    }
  } catch (error: any) {
    console.error('Video generation error:', error);

    // Determine appropriate error message and status
    const errorMessage = error.message || 'Video generation failed';
    const statusCode = errorMessage.includes('timeout') ? 504 : 500;

    return NextResponse.json(
      {
        error: errorMessage,
        success: false,
      },
      { status: statusCode }
    );
  }
}
