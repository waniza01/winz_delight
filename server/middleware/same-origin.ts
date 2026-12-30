import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';
import { fail } from '../lib/errors';

const readOnlyMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

export const sameOrigin = createMiddleware<AppEnv>(async (context, next) => {
  const { method, url } = context.req;
  if (!readOnlyMethods.has(method) && context.req.header('origin') !== new URL(url).origin) {
    fail(403, 'This request came from another website');
  }
  await next();
});
