import { describe, expect, it } from 'vitest';
import { limitHistory, readChatStream } from './chat-stream';

async function read(chunks: Uint8Array[]): Promise<string> {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  let text = '';
  for await (const piece of readChatStream(body)) text += piece;
  return text;
}

const encode = (text: string) => new TextEncoder().encode(text);

describe('readChatStream', () => {
  it('reads chat completion chunks and ignores reasoning', async () => {
    const stream = [
      'data: {"choices":[{"delta":{"role":"assistant","reasoning_content":"hm"}}]}\n\n',
      'data: {"choices":[{"delta":{"content":"Hello "}}]}\n\n',
      'data: {"choices":[{"delta":{"content":"world"}}]}\n\n',
      'data: {"choices":[],"usage":{"total_tokens":3}}\n\ndata: [DONE]\n\n',
    ];
    expect(await read(stream.map(encode))).toBe('Hello world');
  });

  it('reads the response format of older models', async () => {
    expect(await read([encode('data: {"response":"Hi"}\n\ndata: [DONE]')])).toBe('Hi');
  });

  it('gives the same text wherever the bytes are split', async () => {
    const bytes = encode('data: {"response":"Grüße "}\n\ndata: {"response":"dich"}\n\n');
    for (let i = 1; i < bytes.length; i++) {
      expect(await read([bytes.slice(0, i), bytes.slice(i)])).toBe('Grüße dich');
    }
  });
});

describe('limitHistory', () => {
  it('keeps the latest ten messages and shortens long ones', () => {
    const history = Array.from({ length: 14 }, (_, i) => ({
      role: 'user' as const,
      content: `${i}`.padEnd(5_000, '.'),
    }));
    const limited = limitHistory(history);
    expect(limited).toHaveLength(10);
    expect(limited[0].content.startsWith('4.')).toBe(true);
    expect(limited[0].content).toHaveLength(4_000);
  });
});
