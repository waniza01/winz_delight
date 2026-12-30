import { mediaRules, photoTypes, photoWidths } from '@shared/media-rules';
import type { PhotoVariant } from '@shared/schemas/media';

const qualities = [0.82, 0.7, 0.55];

const encode = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

const compress = async (canvas: HTMLCanvasElement) => {
  for (const quality of qualities) {
    for (const type of photoTypes) {
      const blob = await encode(canvas, type, quality);
      if (blob?.type === type && blob.size <= mediaRules.photoFileBytes) return blob;
    }
  }
  throw new Error('This photo is too detailed. Please try another one.');
};

const readPhoto = async (file: File) => {
  if (file.size > mediaRules.originalPhotoBytes) {
    throw new Error('This photo is over 25 MB. Please choose a smaller one.');
  }
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This photo type is not supported here. Please use a JPG or PNG photo.');
  }
};

const resize = async (photo: ImageBitmap, size: PhotoVariant['size']) => {
  const width = Math.min(size, photo.width);
  const height = Math.max(1, Math.round((photo.height * width) / photo.width));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(photo, 0, 0, width, height);
  return { variant: { size, width, height }, blob: await compress(canvas) };
};

export const preparePhoto = async (file: File) => {
  const photo = await readPhoto(file);
  const resized = await Promise.all(photoWidths.map((size) => resize(photo, size)));
  photo.close();
  const form = new FormData();
  form.set('variants', JSON.stringify(resized.map(({ variant }) => variant)));
  resized.forEach(({ variant, blob }) => form.set(String(variant.size), blob, 'photo'));
  return form;
};
