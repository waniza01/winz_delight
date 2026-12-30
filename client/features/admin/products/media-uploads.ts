import { videoRequest } from '@shared/schemas/media';
import { photoTypes, videoTypes } from '@shared/media-rules';
import { api, request } from '@client/lib/api';
import { preparePhoto } from '@client/lib/photo-files';
import { uploadForm } from '@client/lib/upload';
import { readVideoSeconds } from '@client/lib/video-files';

export const acceptedPhotos = [...photoTypes, 'image/png'].join(',');
export const acceptedFiles = [acceptedPhotos, ...videoTypes].join(',');

type OnProgress = (fraction: number) => void;

const uploadPhoto = async (productId: number, file: File, onProgress: OnProgress) =>
  uploadForm({
    url: `/api/admin/products/${productId}/photos`,
    form: await preparePhoto(file),
    onProgress,
  });

const uploadVideo = async (productId: number, file: File, onProgress: OnProgress) => {
  const details = videoRequest.safeParse({
    type: file.type,
    bytes: file.size,
    seconds: await readVideoSeconds(file),
  });
  if (!details.success) throw new Error(details.error.issues[0]?.message);

  const { id, url, fields } = await request(
    api.admin.products[':id'].videos.$post({
      param: { id: String(productId) },
      json: details.data,
    }),
  );
  const form = new FormData();
  Object.entries(fields).forEach(([name, value]) => form.set(name, value));
  form.set('file', file);
  await uploadForm({ url, form, onProgress });
  await request(api.admin.media[':id'].confirm.$post({ param: { id: String(id) } }));
};

export const uploadMedia = (productId: number, file: File, onProgress: OnProgress) =>
  file.type.startsWith('video/')
    ? uploadVideo(productId, file, onProgress)
    : uploadPhoto(productId, file, onProgress);
