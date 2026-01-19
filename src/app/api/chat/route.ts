import { NextRequest } from 'next/server';
import { getOpenAIClient, OPENAI_MODEL } from '@/lib/openai';
import { getProfile } from '@/lib/profileLoader';
import { buildSystemPrompt, buildUserMessage } from '@/lib/promptBuilder';
import { encodeSSE } from '@/lib/streamUtils';

export const runtime = 'edge'; // Use Edge runtime for streaming

/**
 * POST /api/chat
 * Streaming chat endpoint that returns GPT-4 responses via SSE
 */
export async function POST(req: NextRequest) {
  try {
    const { message, conversationHistory } = await req.json();

    if (!message || typeof message !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Load profile data
    const profile = getProfile();

    // Build system prompt
    const systemPrompt = buildSystemPrompt(profile);

    // Build messages array for OpenAI
    const messages: any[] = [
      { role: 'system', content: systemPrompt }
    ];

    // Add conversation history if provided (last 5 messages for context)
    if (conversationHistory && Array.isArray(conversationHistory)) {
      const recentHistory = conversationHistory.slice(-5);
      messages.push(...recentHistory);
    }

    // Add current user message with context
    const userMessage = buildUserMessage(message, profile);
    messages.push({ role: 'user', content: userMessage });

    // Get OpenAI client
    const openai = getOpenAIClient();

    // Create streaming completion
    const stream = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 500,
    });

    // Create readable stream for response
    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || '';

            if (content) {
              const data = encodeSSE({ type: 'chunk', content });
              controller.enqueue(encoder.encode(data));
            }
          }

          // Send done signal
          const doneData = encodeSSE({ type: 'done' });
          controller.enqueue(encoder.encode(doneData));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          const errorData = encodeSSE({
            type: 'error',
            error: 'An error occurred while streaming the response'
          });
          controller.enqueue(encoder.encode(errorData));
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
