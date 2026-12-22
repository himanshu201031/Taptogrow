import { after } from 'next/server';
import { logError } from './observability.ts';

/**
 * Runs work after the response has been sent. Next's `after()` keeps the
 * invocation alive on serverless platforms; outside a request scope (tests,
 * scripts and other Node callers) it throws, so fall back to `setImmediate`.
 */
export function runAfterResponse(
  task: () => Promise<void>,
  event: string,
  fields?: Record<string, unknown>
): void {
  const run = () => Promise.resolve().then(task).catch((error) => logError(event, error, fields));

  try {
    after(run);
  } catch {
    setImmediate(run);
  }
}
