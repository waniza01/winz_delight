import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';
import { readSession } from '../features/auth/session';
import { fail } from '../lib/errors';

export const requireAdmin = createMiddleware<AppEnv>(async (context, next) => {
  const adminId = await readSession(context);
  if (adminId === null) return fail(401, 'Please sign in');
  context.set('adminId', adminId);
  context.header('Cache-Control', 'no-store');
  await next();
});
