import { Hono } from 'hono';
import { categoryInput } from '@shared/schemas/product';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { categoryRepository } from './repository';

export const categoryRoutes = new Hono<AppEnv>()
  .get('/', async (context) => context.json(await categoryRepository(context.env.database).list()))
  .post('/', validate('json', categoryInput), async (context) =>
    context.json(
      { id: await categoryRepository(context.env.database).create(context.req.valid('json')) },
      201,
    ),
  );
