export const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

export const randomHex = (length: number) => toHex(crypto.getRandomValues(new Uint8Array(length)));
