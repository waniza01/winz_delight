import type { Bindings } from '../../env';
import { sha1 } from '../../lib/crypto';
import { fail } from '../../lib/errors';

type VideoDetails = {
  bytes: number;
  duration: number;
  width: number;
  height: number;
};

type Fields = Record<string, string>;

const conversion = 'c_limit,h_1280,w_1280/ac_none,f_mp4,q_auto,vc_h264';

const readConfig = (env: Bindings) => {
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = env;
  if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
    return fail(503, 'Videos are not set up yet. Add the Cloudinary keys first.');
  }
  return { cloud: cloudinaryCloudName, key: cloudinaryApiKey, secret: cloudinaryApiSecret };
};

const signFields = async (fields: Fields, key: string, secret: string) => {
  const text = Object.entries(fields)
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([name, value]) => `${name}=${value}`)
    .join('&');
  return { ...fields, api_key: key, signature: await sha1(`${text}${secret}`) };
};

const timestamp = () => String(Math.floor(Date.now() / 1000));

export const videoUrl = (cloud: string, storageKey: string) =>
  `https://res.cloudinary.com/${cloud}/video/upload/${storageKey}.mp4`;

export const posterUrl = (cloud: string, storageKey: string, width: number) =>
  `https://res.cloudinary.com/${cloud}/video/upload/so_1,c_limit,w_${width},q_auto/${storageKey}.jpg`;

export const videoStore = (env: Bindings) => {
  const { cloud, key, secret } = readConfig(env);
  const endpoint = `https://api.cloudinary.com/v1_1/${cloud}`;

  const readJson = async <Result>(path: string) => {
    const response = await fetch(`${endpoint}/${path}`, {
      headers: { Authorization: `Basic ${btoa(`${key}:${secret}`)}` },
    });
    return response.ok ? ((await response.json()) as Result) : null;
  };

  return {
    createTicket: async (storageKey: string) => ({
      url: `${endpoint}/video/upload`,
      fields: await signFields(
        {
          allowed_formats: 'mp4,mov',
          public_id: storageKey,
          timestamp: timestamp(),
          transformation: conversion,
        },
        key,
        secret,
      ),
    }),

    readDetails: (storageKey: string) =>
      readJson<VideoDetails>(`resources/video/upload/${encodeURI(storageKey)}`),

    readCreditsUsed: async () => {
      const usage = await readJson<{ credits?: { usage?: number } }>('usage');
      return usage?.credits?.usage ?? 0;
    },

    remove: async (storageKey: string) => {
      const fields = await signFields(
        { invalidate: 'true', public_id: storageKey, timestamp: timestamp() },
        key,
        secret,
      );
      const response = await fetch(`${endpoint}/video/destroy`, {
        method: 'POST',
        body: new URLSearchParams(fields),
      });
      if (!response.ok) throw new Error('The video service did not delete the file');
    },
  };
};
