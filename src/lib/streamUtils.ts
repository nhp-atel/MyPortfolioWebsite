/**
 * Create a readable stream for Server-Sent Events
 */
export function createStreamResponse(
  stream: ReadableStream<Uint8Array>
): Response {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

/**
 * Encode a message for SSE format
 */
export function encodeSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}
