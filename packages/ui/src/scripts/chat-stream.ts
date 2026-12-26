/** Limits of the chat worker's request validation (apps/chat-worker/src/index.ts) */
const MAX_HISTORY_LENGTH = 10;
const MAX_HISTORY_MESSAGE_LENGTH = 4_000;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Shortens the history to what the worker accepts. */
export function limitHistory(history: ChatMessage[]): ChatMessage[] {
  return history.slice(-MAX_HISTORY_LENGTH).map(({ role, content }) => ({
    role,
    content: content.slice(0, MAX_HISTORY_MESSAGE_LENGTH),
  }));
}

/** Text of one SSE line; Workers AI models send either chat completion chunks or `response`. */
function parseLine(line: string): string {
  if (!line.startsWith('data:')) return '';
  const data = line.slice(5).trim();
  if (!data || data === '[DONE]') return '';
  const event = JSON.parse(data);
  return event.choices?.[0]?.delta?.content ?? event.response ?? '';
}

/** Yields the text pieces of an SSE response, whatever way the network splits the lines. */
export async function* readChatStream(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = done ? '' : (lines.pop() ?? '');
    for (const line of lines) {
      const text = parseLine(line);
      if (text) yield text;
    }
    if (done) return;
  }
}
