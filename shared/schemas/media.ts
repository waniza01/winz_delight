import { z } from 'zod';
import { mediaRules, photoWidths, videoTypes } from '../media-rules';
import { identifier } from './common';

export const photoVariant = z.object({
  size: z.literal(photoWidths),
  width: z.number().int().positive().max(1600),
  height: z.number().int().positive().max(6400),
});

export const photoVariants = z.array(photoVariant).length(photoWidths.length);

export const videoRequest = z.object({
  type: z.enum(videoTypes, { error: 'Use an MP4 or iPhone video' }),
  bytes: z.number().int().positive().max(mediaRules.videoBytes, 'Use a video under 100 MB'),
  seconds: z
    .number()
    .positive()
    .max(mediaRules.videoSeconds + 1, 'Use a video of 60 seconds or less'),
});

export const mediaOrder = z.object({ ids: z.array(identifier).min(1).max(20) });

export type PhotoVariant = z.output<typeof photoVariant>;
export type VideoRequest = z.output<typeof videoRequest>;
