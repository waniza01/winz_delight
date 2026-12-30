import { Hono } from 'hono';
import { mediaRules } from '@shared/media-rules';
import { idParam } from '@shared/schemas/common';
import { mediaOrder, videoRequest } from '@shared/schemas/media';
import { productInput, visibilityInput } from '@shared/schemas/product';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { mediaRepository } from '../media/repository';
import { mediaService } from '../media/service';
import { productRepository } from './repository';
import { productService } from './service';

const ownedBy = (id: number) => ({ column: 'product_id', id }) as const;

export const productRoutes = new Hono<AppEnv>()
  .get('/', async (context) => context.json(await productService(context.env).list()))
  .post('/', validate('json', productInput), async (context) =>
    context.json({ id: await productService(context.env).create(context.req.valid('json')) }, 201),
  )
  .get('/:id', validate('param', idParam), async (context) =>
    context.json(await productService(context.env).find(context.req.valid('param').id)),
  )
  .put('/:id', validate('param', idParam), validate('json', productInput), async (context) => {
    const { id } = context.req.valid('param');
    await productService(context.env).update(id, context.req.valid('json'));
    return context.json({ id });
  })
  .patch('/:id', validate('param', idParam), validate('json', visibilityInput), async (context) => {
    const { id } = context.req.valid('param');
    const { isVisible } = context.req.valid('json');
    await productRepository(context.env.database).setVisible(id, isVisible);
    return context.json({ id });
  })
  .delete('/:id', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param');
    await productRepository(context.env.database).remove(id);
    return context.json({ id });
  })
  .post('/:id/restore', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param');
    await productRepository(context.env.database).restore(id);
    return context.json({ id });
  })
  .post('/:id/photos', validate('param', idParam), async (context) => {
    const owner = ownedBy(context.req.valid('param').id);
    const form = await context.req.formData();
    const id = await mediaService(context.env).addPhoto(owner, form, mediaRules.photosPerProduct);
    return context.json({ id }, 201);
  })
  .post(
    '/:id/videos',
    validate('param', idParam),
    validate('json', videoRequest),
    async (context) =>
      context.json(
        await mediaService(context.env).requestVideo(
          ownedBy(context.req.valid('param').id),
          context.req.valid('json'),
        ),
        201,
      ),
  )
  .put(
    '/:id/media-order',
    validate('param', idParam),
    validate('json', mediaOrder),
    async (context) => {
      const { id } = context.req.valid('param');
      await mediaRepository(context.env.database).reorder(id, context.req.valid('json').ids);
      return context.json({ id });
    },
  );
