import { toHex } from './hex';

export const passwordScheme = 'pbkdf2-sha256:600000';

const rounds = Number(passwordScheme.split(':')[1]);
const encoder = new TextEncoder();

export const stretchPassword = async (password: string, salt: string) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: rounds },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
};
