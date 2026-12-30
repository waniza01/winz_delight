import type { D1Database, Fetcher, KVNamespace } from '@cloudflare/workers-types';

export type Bindings = {
  database: D1Database;
  photos: KVNamespace;
  assets: Fetcher;
  passwordPepper: string;
  loginHashSecret: string;
  cloudinaryCloudName?: string;
  cloudinaryApiKey?: string;
  cloudinaryApiSecret?: string;
};

export type AppEnv = {
  Bindings: Bindings;
  Variables: { adminId: number };
};
