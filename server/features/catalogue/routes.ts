import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { catalogueService } from './service';

const slugParam = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/) });

export const catalogueRoutes = new Hono<AppEnv>()
  .get('/home', async (context) => context.json(await catalogueService(context.env).readHome()))
  .get('/products/:slug', validate('param', slugParam), async (context) => {
    const { slug } = context.req.valid('param');
    return context.json(await catalogueService(context.env).readProduct(slug));
  })
  .get('/builder-items', async (context) =>
    context.json(await catalogueService(context.env).readBuilderItems()),
  )
  .get('/payment-accounts', async (context) =>
    context.json(await catalogueService(context.env).readPaymentAccounts()),
  );
