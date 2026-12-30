import { Hono } from 'hono';
import { idParam } from '@shared/schemas/common';
import type { AppEnv } from '../../env';
import { fail } from '../../lib/errors';
import { validate } from '../../lib/validate';
import { photoStore } from './photo-store';
import { mediaRepository } from './repository';
import { mediaService } from './service';

export const mediaFiles = new Hono<AppEnv>().get('/*', async (context) => {
  const key = context.req.path.replace(/^\/media\//, '');
  const photo = await photoStore(context.env).read(key);
  if (!photo) return fail(404, 'This photo was not found');
  return context.body(photo.bytes, 200, {
    'Content-Type': photo.type,
    'Cache-Control': 'public, max-age=31536000, immutable',
  });
});

export const mediaAdminRoutes = new Hono<AppEnv>()
  .post('/:id/confirm', validate('param', idParam), async (context) => {
    await mediaService(context.env).confirmVideo(context.req.valid('param').id);
    return context.json({ saved: true });
  })
  .post('/:id/restore', validate('param', idParam), async (context) => {
    await mediaRepository(context.env.database).setDeleted(context.req.valid('param').id, false);
    return context.json({ saved: true });
  })
  .delete('/:id', validate('param', idParam), async (context) => {
    await mediaRepository(context.env.database).setDeleted(context.req.valid('param').id, true);
    return context.json({ saved: true });
  });
