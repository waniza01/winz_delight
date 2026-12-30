import type { PromotionFormValues } from '@shared/schemas/promotion';
import { CardBody } from '@client/components/product-card';
import { themeStyle } from '@client/components/promotion/window-frame';
import type { AdminProduct } from '../admin-queries';

type Props = {
  values: PromotionFormValues;
  isEnabled: boolean;
  product: AdminProduct | undefined;
};

const exampleProduct = {
  title: 'Your product',
  priceMode: 'fixed',
  basePrice: 5000,
  cover: null,
} as const;

const examplePrice = 5000;

export const PromotionPreview = ({ values, isEnabled, product }: Props) => {
  const { themeKey, badgeText = '', bannerText = '', discountType, discountValue } = values;
  const { title, cover, basePrice } = product ?? exampleProduct;
  const promotion = isEnabled
    ? {
        id: 0,
        themeKey,
        badgeText,
        bannerText,
        discountType,
        discountValue: Number.isFinite(discountValue) ? discountValue : 0,
        endsAt: null,
      }
    : null;

  return (
    <section aria-label="Preview" className="flex w-full max-w-[320px] flex-col gap-3.5 xl:flex-1">
      <h2 className="display-title text-[28px] leading-tight font-semibold">
        Preview: switched {isEnabled ? 'on' : 'off'}
      </h2>
      {isEnabled && bannerText && (
        <p
          style={themeStyle(themeKey)}
          className="rounded-lg bg-(--surface) px-3.5 py-3 leading-snug font-medium text-(--ink)"
        >
          {bannerText}
        </p>
      )}
      <CardBody
        product={{
          title,
          cover,
          priceMode: 'fixed',
          basePrice: basePrice ?? examplePrice,
          hasVideo: false,
          promotion,
        }}
      />
      <p className="text-base text-muted">
        Nothing changes in the shop until you switch it on. Switch it off and the normal card and
        normal price come back.
      </p>
    </section>
  );
};
