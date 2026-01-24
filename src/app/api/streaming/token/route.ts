import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

/**
 * POST /api/streaming/token
 *
 * Creates a session token for HeyGen Streaming Avatar SDK.
 * This endpoint must run server-side to protect the API key.
 *
 * @returns {Object} { token: string, expiresAt: number }
 */
export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.HEYGEN_API_KEY;

    if (!apiKey) {
      console.error('HEYGEN_API_KEY not configured');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // Call HeyGen API to create session token
    console.log('Requesting token from HeyGen API...');
    const response = await fetch('https://api.heygen.com/v1/streaming.create_token', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HeyGen token creation failed:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      throw new Error(`Token creation failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('Token created successfully');

    // HeyGen returns either:
    // { code: 100, data: { token } } OR { error: null, data: { token } }
    if (!data.data?.token) {
      console.error('Unexpected HeyGen response:', data);
      throw new Error('Invalid response from HeyGen API - no token found');
    }

    // Check for API errors
    if (data.error) {
      console.error('HeyGen API error:', data.error);
      throw new Error(`HeyGen API error: ${data.error}`);
    }

    return NextResponse.json({
      token: data.data.token,
      expiresAt: Date.now() + (30 * 60 * 1000), // 30 minutes
    });
  } catch (error: any) {
    console.error('Token creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create session token' },
      { status: 500 }
    );
  }
}
