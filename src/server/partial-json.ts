// Reads the string value of `key` from JSON text that is still streaming in, returning as much of it
// as has arrived. Returns '' until the value starts.
export function readPartialJsonString(raw: string, key: string): string {
  const keyAt = raw.indexOf(`"${key}"`);
  if (keyAt < 0) return '';
  const colon = raw.indexOf(':', keyAt + key.length + 2);
  const open = colon < 0 ? -1 : raw.indexOf('"', colon + 1);
  if (open < 0) return '';

  let end = open + 1;
  while (end < raw.length && raw[end] !== '"') {
    end += raw[end] === '\\' ? 2 : 1;
  }

  let body = raw.slice(open + 1, Math.min(end, raw.length));
  if (end >= raw.length) {
    // The text was cut mid-value: drop an escape sequence that has not fully arrived yet.
    if (end > raw.length) body = body.slice(0, -1);
    body = body.replace(/\\u[0-9a-fA-F]{0,3}$/, '');
  }

  try {
    return JSON.parse(`"${body}"`) as string;
  } catch {
    return body;
  }
}
