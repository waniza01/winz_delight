import { randomHex } from '@shared/hex';
import { mediaRules, photoTypes } from '@shared/media-rules';
import { photoVariants, type VideoRequest } from '@shared/schemas/media';
import type { Bindings } from '../../env';
import { fail, found } from '../../lib/errors';
import { detectPhotoType, photoStore, type PhotoFile } from './photo-store';
import { mediaRepository, type MediaOwner, type MediaRow } from './repository';
import { videoStore } from './video-store';

const folders = { product_id: 'products', builder_item_id: 'items' } as const;

const newStorageKey = ({ column, id }: MediaOwner) => `${folders[column]}/${id}/${randomHex(12)}`;

const totalBytes = (files: PhotoFile[]) =>
  files.reduce((total, { bytes }) => total + bytes.byteLength, 0);

const readPhotoFiles = async (form: FormData): Promise<PhotoFile[]> => {
  const parsed = photoVariants.safeParse(JSON.parse(String(form.get('variants') ?? '[]')));
  if (!parsed.success) return fail(400, 'The photo could not be read');
  return Promise.all(
    parsed.data.map(async (variant) => {
      const file = form.get(String(variant.size));
      if (!(file instanceof File) || file.size > mediaRules.photoFileBytes) {
        return fail(400, 'This photo is too big. Please try another one.');
      }
      const bytes = await file.arrayBuffer();
      const type = detectPhotoType(bytes);
      if (!type || !photoTypes.includes(type)) return fail(400, 'Use a JPG, PNG or WebP photo');
      return { ...variant, bytes, type };
    }),
  );
};

export const mediaService = (env: Bindings) => {
  const repository = mediaRepository(env.database);

  const checkRoom = async (owner: MediaOwner, kind: MediaRow['kind'], limit: number) => {
    if ((await repository.countActive(owner, kind)) >= limit) {
      fail(409, `You can add up to ${limit} ${kind}${limit === 1 ? '' : 's'} here`);
    }
  };

  const savePhoto = async (owner: MediaOwner, files: PhotoFile[]) => {
    const storageKey = newStorageKey(owner);
    const bytesTotal = totalBytes(files);
    const variants = files.map(({ size, width, height }) => ({ size, width, height }));
    const id = await repository.reserve({ owner, kind: 'photo', storageKey, variants, bytesTotal });
    if (id === null) return fail(507, 'Photo storage is full. Delete some old photos first.');
    await photoStore(env).save(storageKey, files);
    const largest = variants.reduce((best, next) => (next.width > best.width ? next : best));
    await repository.markReady(id, { ...largest, bytesTotal });
    return id;
  };

  return {
    savePhoto,

    addPhoto: async (owner: MediaOwner, form: FormData, limit: number) => {
      const files = await readPhotoFiles(form);
      await checkRoom(owner, 'photo', limit);
      return savePhoto(owner, files);
    },

    requestVideo: async (owner: MediaOwner, { bytes }: VideoRequest) => {
      const store = videoStore(env);
      await checkRoom(owner, 'video', mediaRules.videosPerProduct);
      const storageKey = newStorageKey(owner);
      const id = await repository.reserve({
        owner,
        kind: 'video',
        storageKey,
        variants: [],
        bytesTotal: bytes,
      });
      return { id: found(id, 'Video'), ...(await store.createTicket(storageKey)) };
    },

    confirmVideo: async (id: number) => {
      const video = found(await repository.find(id), 'Video');
      const details = await videoStore(env).readDetails(video.storageKey);
      if (!details || details.duration > mediaRules.videoSeconds + 1) {
        return fail(400, 'The video did not upload properly. Please try again.');
      }
      await repository.markReady(id, {
        width: details.width,
        height: details.height,
        durationMs: Math.round(details.duration * 1000),
        bytesTotal: details.bytes,
      });
    },

    cleanUp: async () => {
      const expired = await repository.listExpired();
      const outcomes = await Promise.allSettled(
        expired.map(async ({ id, kind, storageKey, variants }) => {
          if (kind === 'video') await videoStore(env).remove(storageKey);
          else await photoStore(env).remove(storageKey, variants);
          return id;
        }),
      );
      const removed = outcomes.flatMap((outcome) =>
        outcome.status === 'fulfilled' ? [outcome.value] : [],
      );
      if (removed.length > 0) await repository.forget(removed);
      await repository.removeEmptyOwners();
      return removed.length;
    },
  };
};
