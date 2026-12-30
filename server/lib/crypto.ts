import { toHex } from '@shared/hex';

const encoder = new TextEncoder();

const digest = async (algorithm: 'SHA-1' | 'SHA-256', text: string) =>
  toHex(new Uint8Array(await crypto.subtle.digest(algorithm, encoder.encode(text))));

export const sha256 = (text: string) => digest('SHA-256', text);

export const sha1 = (text: string) => digest('SHA-1', text);

export const keyedHash = async (secret: string, text: string) => {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return toHex(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text))));
};

export const sameText = (first: string, second: string) => {
  if (first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index += 1) {
    difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  }
  return difference === 0;
};
