import crypto from 'node:crypto';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomFromAlphabet(length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[crypto.randomInt(0, CODE_ALPHABET.length)];
  }
  return out;
}

export function generatePublicCode(length = 8): string {
  return randomFromAlphabet(length);
}

export function generateBatchCode(): string {
  return `B-${randomFromAlphabet(6)}`;
}
