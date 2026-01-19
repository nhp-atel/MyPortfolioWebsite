import { NextRequest, NextResponse } from 'next/server';
import { generateVideo, waitForVideoCompletion } from '@/lib/heygen';

// Use Node.js runtime for longer timeout (video generation takes 2-5 minutes)
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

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

    // Wait for video completion (with 5 minute timeout)
    // Polling every 5 seconds for up to 60 attempts = 5 minutes max
    const videoUrl = await waitForVideoCompletion(videoId, 60, 5000);

    return NextResponse.json({
      success: true,
      videoUrl,
      videoId,
      status: 'completed',
    });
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
