import { formatRupees } from './money';

export const discountTypes = ['none', 'percent', 'fixed'] as const;
export const priceModes = ['fixed', 'starting_from', 'ask_whatsapp'] as const;

export type DiscountType = (typeof discountTypes)[number];
export type PriceMode = (typeof priceModes)[number];

export type Discount = {
  discountType: DiscountType;
  discountValue: number;
};

type Priced = {
  priceMode: PriceMode;
  basePrice: number | null;
};

export const discountedPrice = (price: number, discount: Discount | null) => {
  if (!discount || discount.discountType === 'none') return price;
  const reduced =
    discount.discountType === 'percent'
      ? Math.round((price * (100 - discount.discountValue)) / 100)
      : price - discount.discountValue;
  return reduced > 0 ? reduced : price;
};

export const describePrice = ({ priceMode, basePrice }: Priced, discount: Discount | null) => {
  if (priceMode === 'ask_whatsapp' || basePrice === null) {
    return { current: 'Ask for price', original: null };
  }
  const price = discountedPrice(basePrice, discount);
  const prefix = priceMode === 'starting_from' ? 'From ' : '';
  return {
    current: `${prefix}${formatRupees(price)}`,
    original: price < basePrice ? formatRupees(basePrice) : null,
  };
};

export const describeDiscount = ({ discountType, discountValue }: Discount) => {
  if (discountType === 'percent') return `${discountValue}% off`;
  if (discountType === 'fixed') return `${formatRupees(discountValue)} off`;
  return '';
};
