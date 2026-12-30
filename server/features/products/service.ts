import type { ProductInput } from '@shared/schemas/product';
import type { Bindings } from '../../env';
import { found } from '../../lib/errors';
import { presentMedia } from '../media/presenter';
import { mediaRepository } from '../media/repository';
import { productRepository } from './repository';

export const productService = (env: Bindings) => {
  const repository = productRepository(env.database);
  const media = mediaRepository(env.database);

  return {
    list: async () => {
      const [products, files] = await Promise.all([
        repository.listForAdmin(),
        media.listReady('product_id'),
      ]);
      const filesByProduct = Map.groupBy(files, ({ productId }) => productId);
      return products.map(({ id, title, categoryId, priceMode, basePrice, isVisible }) => {
        const owned = filesByProduct.get(id) ?? [];
        const videos = owned.filter(({ kind }) => kind === 'video').length;
        return {
          id,
          title,
          categoryId,
          priceMode,
          basePrice,
          isVisible,
          cover: owned.map(presentMedia(env))[0] ?? null,
          photoCount: owned.length - videos,
          videoCount: videos,
        };
      });
    },

    find: async (id: number) => {
      const [product, sizes, files] = await Promise.all([
        repository.findForAdmin(id),
        repository.listSizes(id),
        media.listReady('product_id', id),
      ]);
      return { ...found(product, 'Product'), sizes, media: files.map(presentMedia(env)) };
    },

    create: async (input: ProductInput) => {
      const id = await repository.create(input);
      await repository.replaceSizes(id, input.sizes);
      return id;
    },

    update: async (id: number, input: ProductInput) => {
      await repository.update(id, input);
      await repository.replaceSizes(id, input.sizes);
    },
  };
};
