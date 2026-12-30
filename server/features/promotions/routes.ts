import { Hono } from 'hono';
import { idParam } from '@shared/schemas/common';
import { enabledInput, promotionInput } from '@shared/schemas/promotion';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { promotionRepository } from './repository';
import { promotionService } from './service';

export const promotionRoutes = new Hono<AppEnv>()
  .get('/', async (context) => context.json(await promotionService(context.env.database).list()))
  .post('/', validate('json', promotionInput), async (context) =>
    context.json(
      { id: await promotionService(context.env.database).create(context.req.valid('json')) },
      201,
    ),
  )
  .put('/:id', validate('param', idParam), validate('json', promotionInput), async (context) => {
    const { id } = context.req.valid('param');
    await promotionService(context.env.database).update(id, context.req.valid('json'));
    return context.json({ id });
  })
  .patch('/:id', validate('param', idParam), validate('json', enabledInput), async (context) => {
    const { id } = context.req.valid('param');
    const { isEnabled } = context.req.valid('json');
    await promotionRepository(context.env.database).setEnabled(id, isEnabled);
    return context.json({ id });
  })
  .delete('/:id', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param');
    await promotionRepository(context.env.database).remove(id);
    return context.json({ id });
  });
