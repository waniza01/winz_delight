import type { Bindings } from '../../env';
import { found } from '../../lib/errors';
import { builderService } from '../builder/service';
import { categoryRepository } from '../categories/repository';
import { presentMedia, type Media } from '../media/presenter';
import { mediaRepository } from '../media/repository';
import { productRepository, type ShopProductRow } from '../products/repository';
import { promotionRepository, type LivePromotion } from '../promotions/repository';
import { settingsRepository } from '../settings/repository';

const videosOnHome = 3;

const pickPromotion = (promotions: LivePromotion[], promotionId: number | null) =>
  promotions.find(({ id }) => id === promotionId) ?? null;

const toCard = (product: ShopProductRow, media: Media[], promotions: LivePromotion[]) => {
  const { id, title, slug, categoryId, priceMode, basePrice, promotionId } = product;
  return {
    id,
    title,
    slug,
    categoryId,
    priceMode,
    basePrice,
    cover: media[0] ?? null,
    hasVideo: media.some(({ kind }) => kind === 'video'),
    promotion: pickPromotion(promotions, promotionId),
  };
};

export type ProductCardData = ReturnType<typeof toCard>;

export const catalogueService = (env: Bindings) => {
  const products = productRepository(env.database);
  const promotions = promotionRepository(env.database);
  const settings = settingsRepository(env.database);

  const listMedia = async (productId?: number) => {
    const [files, areVideosHidden] = await Promise.all([
      mediaRepository(env.database).listReady('product_id', productId),
      settings.areVideosHidden(),
    ]);
    return files.filter(({ kind }) => kind === 'photo' || !areVideosHidden);
  };

  return {
    readHome: async () => {
      const [shop, categories, rows, live, files] = await Promise.all([
        settings.readShop(),
        categoryRepository(env.database).list(),
        products.listForShop(),
        promotions.listLive(),
        listMedia(),
      ]);
      const filesByProduct = Map.groupBy(files, ({ productId }) => productId);
      const mediaOf = (productId: number) =>
        (filesByProduct.get(productId) ?? []).map(presentMedia(env));
      const cards = rows.map((row) => toCard(row, mediaOf(row.id), live));
      const promotion = live.find(({ bannerText }) => bannerText) ?? null;
      const { showPaymentAccounts: _, ...publicSettings } = shop;

      return {
        settings: publicSettings,
        categories,
        products: cards,
        banner: promotion && {
          promotion,
          photo:
            cards.find((card) => card.cover && card.promotion?.id === promotion.id)?.cover ?? null,
        },
        videos: cards
          .flatMap(({ id, title }) =>
            mediaOf(id)
              .filter(({ kind }) => kind === 'video')
              .slice(0, 1)
              .map((video) => ({ title, video })),
          )
          .slice(0, videosOnHome),
      };
    },

    readProduct: async (slug: string) => {
      const row = found(await products.findForShop(slug), 'This item');
      const [sizes, live, files] = await Promise.all([
        products.listSizes(row.id),
        promotions.listLive(),
        listMedia(row.id),
      ]);
      const media = files.map(presentMedia(env));
      const { description, flavours, isCustomisable } = row;
      return { ...toCard(row, media, live), description, flavours, isCustomisable, sizes, media };
    },

    readBuilderItems: async () =>
      (await builderService(env).list()).filter(({ isAvailable }) => isAvailable),

    readPaymentAccounts: async () => {
      const { showPaymentAccounts } = await settings.readShop();
      return showPaymentAccounts ? settings.listAccounts() : [];
    },
  };
};
