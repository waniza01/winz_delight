import { formatDay } from '@shared/karachi-time';
import { formatRupees } from '@shared/money';
import { describePrice, discountedPrice } from '@shared/pricing';
import { composeMessage } from '@shared/whatsapp';
import type { ProductDetails } from '@client/lib/queries';

export type OrderChoices = {
  size: string;
  flavour: string;
  message: string;
  date: string;
  name: string;
  area: string;
};

export const firstChoices = ({ sizes, flavours }: ProductDetails): OrderChoices => ({
  size: sizes[0]?.label ?? '',
  flavour: flavours[0] ?? '',
  message: '',
  date: '',
  name: '',
  area: '',
});

export const priceFor = (product: ProductDetails, sizeLabel: string) => {
  const size = product.sizes.find(({ label }) => label === sizeLabel);
  if (!size || product.priceMode === 'ask_whatsapp') {
    return describePrice(product, product.promotion);
  }
  const price = discountedPrice(size.price, product.promotion);
  return {
    current: formatRupees(price),
    original: price < size.price ? formatRupees(size.price) : null,
  };
};

export const orderMessage = (product: ProductDetails, choices: OrderChoices) => {
  const { current, original } = priceFor(product, choices.size);
  const offer = original && product.promotion ? ` (${product.promotion.badgeText})` : '';
  return composeMessage('Salam! I want to order:', [
    ['Item', product.title],
    ['Size', choices.size],
    ['Flavour', choices.flavour],
    ['Message', choices.message],
    ['Date', choices.date && formatDay(choices.date, { year: 'numeric' })],
    ['Price shown', `${current}${offer}`],
    ['Name', choices.name],
    ['Area', choices.area],
  ]);
};
