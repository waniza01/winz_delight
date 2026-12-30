import type { D1Migration } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import type { Bindings } from '@server/env';

export const testEnv = env as unknown as Bindings & { migrations: D1Migration[] };
