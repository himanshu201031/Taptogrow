import { describe, expect, it, vi } from 'vitest';
import { ndjsonResponse } from '../src/server/http.ts';
import { readPartialJsonString } from '../src/server/partial-json.ts';
import { DomainError } from '../src/server/services/qr-codes.ts';

describe('Streaming review drafts', () => {
  it('reads a string value out of JSON that is still arriving', () => {
    const full = '{"status": "ready", "reviewDraft": "Loved the \\"cold brew\\" \u0939\u093f\u0928\u094d\u0926\u0940.\\nSecond line", "followUpQuestion": ""}';

    expect(readPartialJsonString('', 'reviewDraft')).toBe('');
    expect(readPartialJsonString('{"status": "rea', 'status')).toBe('rea');
    expect(readPartialJsonString('{"status": "ready", "reviewDraft"', 'reviewDraft')).toBe('');
    expect(readPartialJsonString('{"status": "ready", "reviewDraft": "Loved the', 'reviewDraft')).toBe('Loved the');
    expect(readPartialJsonString(full, 'status')).toBe('ready');
    expect(readPartialJsonString(full, 'reviewDraft')).toBe('Loved the "cold brew" \u0939\u093f\u0928\u094d\u0926\u0940.\nSecond line');
    expect(readPartialJsonString(full, 'followUpQuestion')).toBe('');

    // Every prefix yields a prefix of the final text: a cut inside an escape never leaks a stray backslash.
    const finalDraft = readPartialJsonString(full, 'reviewDraft');
    for (let cut = 0; cut <= full.length; cut++) {
      expect(finalDraft.startsWith(readPartialJsonString(full.slice(0, cut), 'reviewDraft'))).toBe(true);
    }
    expect(readPartialJsonString('{"reviewDraft": "caf\\u00e', 'reviewDraft')).toBe('caf');
    expect(readPartialJsonString('{"reviewDraft": "caf\\u00e9 ok', 'reviewDraft')).toBe('caf\u00e9 ok');
  });

  it('sends events as NDJSON lines and reports a mid-stream failure as a final error event', async () => {
    const ok = ndjsonResponse(
      (async function* () {
        yield { type: 'partial', output: { reviewDraft: 'Sam' } };
        yield { type: 'done', output: { reviewDraft: 'Sample' } };
      })()
    );
    expect(ok.headers.get('content-type')).toContain('application/x-ndjson');
    expect(ok.headers.get('cache-control')).toBe('no-store');
    expect((await ok.text()).trim().split('\n').map((line) => JSON.parse(line).type)).toEqual(['partial', 'done']);

    const failing = ndjsonResponse(
      (async function* () {
        yield { type: 'partial', output: { reviewDraft: 'Sam' } };
        throw new DomainError('The AI assistant is busy right now.', 503);
      })()
    );
    const events = (await failing.text()).trim().split('\n').map((line) => JSON.parse(line));
    expect(events).toHaveLength(2);
    expect(events[1]).toEqual({ type: 'error', error: 'The AI assistant is busy right now.' });

    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const unexpected = ndjsonResponse(
        (async function* () {
          throw new Error('database password leaked in message');
          yield 0;
        })()
      );
      expect(JSON.parse((await unexpected.text()).trim())).toEqual({
        type: 'error',
        error: 'An unexpected server error occurred.',
      });
    } finally {
      errorLog.mockRestore();
    }
  });
});
