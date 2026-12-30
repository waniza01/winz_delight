import { Hono } from 'hono';
import { builderItemInput } from '@shared/schemas/builder';
import { idParam } from '@shared/schemas/common';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { builderRepository } from './repository';
import { builderService } from './service';

export const builderRoutes = new Hono<AppEnv>()
  .get('/', async (context) => context.json(await builderService(context.env).list()))
  .post('/', validate('json', builderItemInput), async (context) =>
    context.json(
      { id: await builderRepository(context.env.database).create(context.req.valid('json')) },
      201,
    ),
  )
  .put('/:id', validate('param', idParam), validate('json', builderItemInput), async (context) => {
    const { id } = context.req.valid('param');
    await builderRepository(context.env.database).update(id, context.req.valid('json'));
    return context.json({ id });
  })
  .delete('/:id', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param');
    await builderRepository(context.env.database).remove(id);
    return context.json({ id });
  })
  .post('/:id/photo', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param');
    const form = await context.req.formData();
    return context.json({ id: await builderService(context.env).replacePhoto(id, form) }, 201);
  });
