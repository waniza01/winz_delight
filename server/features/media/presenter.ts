import { photoWidths } from '@shared/media-rules';
import type { Bindings } from '../../env';
import { photoUrl } from './photo-store';
import type { MediaRow } from './repository';
import { posterUrl, videoUrl } from './video-store';

export type Media = {
  id: number;
  kind: MediaRow['kind'];
  alt: string;
  width: number | null;
  height: number | null;
  sources: { width: number; url: string }[];
  videoUrl: string | null;
};

export const presentMedia =
  ({ cloudinaryCloudName: cloud = '' }: Pick<Bindings, 'cloudinaryCloudName'>) =>
  ({ id, kind, altText, width, height, storageKey, variants }: MediaRow): Media => ({
    id,
    kind,
    alt: altText,
    width,
    height,
    videoUrl: kind === 'video' ? videoUrl(cloud, storageKey) : null,
    sources:
      kind === 'video'
        ? photoWidths.map((size) => ({ width: size, url: posterUrl(cloud, storageKey, size) }))
        : variants.map((variant) => ({
            width: variant.width,
            url: photoUrl(storageKey, variant.size),
          })),
  });
