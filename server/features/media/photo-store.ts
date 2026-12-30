import type { Bindings } from '../../env';
import type { PhotoVariant } from '@shared/schemas/media';

export type PhotoFile = PhotoVariant & { bytes: ArrayBuffer; type: string };

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);

export const detectPhotoType = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 12));
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  const isWebp =
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8);
  return isWebp ? 'image/webp' : null;
};

const fileKey = (storageKey: string, size: number) => `${storageKey}/${size}`;

export const photoUrl = (storageKey: string, size: number) => `/media/${fileKey(storageKey, size)}`;

export const photoStore = ({ photos }: Pick<Bindings, 'photos'>) => ({
  save: (storageKey: string, files: PhotoFile[]) =>
    Promise.all(
      files.map(({ size, bytes, type }) =>
        photos.put(fileKey(storageKey, size), bytes, { metadata: { type } }),
      ),
    ),

  read: async (key: string) => {
    const { value, metadata } = await photos.getWithMetadata<{ type: string }>(key, 'arrayBuffer');
    return value ? { bytes: value, type: metadata?.type ?? 'image/jpeg' } : null;
  },

  remove: (storageKey: string, variants: PhotoVariant[]) =>
    Promise.all(variants.map(({ size }) => photos.delete(fileKey(storageKey, size)))),
});
