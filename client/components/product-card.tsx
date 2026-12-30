import { Link } from 'react-router';
import { describeDiscount, describePrice } from '@shared/pricing';
import { promotionThemes } from '@shared/promotion-themes';
import { classNames } from '@client/lib/class-names';
import type { Media, ProductCardData, Promotion } from '@client/lib/queries';
import { PlayIcon } from './icons';
import { Photo } from './photo';
import { Ornaments } from './promotion/ornaments';
import { isWindowShape } from './promotion/shapes';
import { themeStyle, WindowFrame } from './promotion/window-frame';

export type CardContent = Pick<
  ProductCardData,
  'title' | 'priceMode' | 'basePrice' | 'cover' | 'hasVideo' | 'promotion'
>;

const cardSizes = '(min-width: 768px) 270px, 45vw';

const promotionWords = (promotion: Promotion) =>
  [promotion.badgeText, describeDiscount(promotion)].filter(Boolean).join(', ');

const PhotoWindow = ({
  title,
  cover,
  promotion,
}: {
  title: string;
  cover: Media | null;
  promotion: Promotion;
}) => {
  const { frame } = promotionThemes[promotion.themeKey];
  if (!isWindowShape(frame)) {
    return (
      <>
        <Photo media={cover} alt={title} sizes={cardSizes} className="absolute inset-0 size-full" />
        <span className="absolute top-2.5 left-2.5 grid size-[68px] place-content-center rounded-full bg-(--price) p-1 text-center text-[13px] leading-tight font-medium text-white">
          {describeDiscount(promotion) || promotion.badgeText}
        </span>
      </>
    );
  }
  return (
    <>
      <Photo
        media={cover}
        alt={title}
        sizes={cardSizes}
        className="absolute inset-[3%] h-[86%] w-[94%]"
      />
      <WindowFrame shape={frame} height={400}>
        <Ornaments shape={frame} />
      </WindowFrame>
      <span className="absolute inset-x-0 bottom-[2%] grid h-[10%] place-items-center px-1 text-[13px] leading-none font-medium whitespace-nowrap text-(--ink) md:text-[15px]">
        {promotionWords(promotion)}
      </span>
    </>
  );
};

export const PriceLine = ({
  product,
}: {
  product: Pick<CardContent, 'priceMode' | 'basePrice' | 'promotion'>;
}) => {
  const { current, original } = describePrice(product, product.promotion);
  return (
    <span className="flex flex-wrap gap-x-2.5">
      <span className={classNames('font-medium', original ? 'text-(--price)' : 'text-muted')}>
        {current}
      </span>
      {original && <s className="text-faded">{original}</s>}
    </span>
  );
};

export const CardBody = ({ product }: { product: CardContent }) => {
  const { title, cover, hasVideo, promotion } = product;
  const isFramed = promotion && isWindowShape(promotionThemes[promotion.themeKey].frame);
  return (
    <span
      className="flex h-full flex-col"
      style={promotion ? themeStyle(promotion.themeKey) : undefined}
    >
      <span className="relative block aspect-4/5 overflow-hidden rounded-photo bg-blush">
        {promotion ? (
          <PhotoWindow {...{ title, cover, promotion }} />
        ) : (
          <Photo
            media={cover}
            alt={title}
            sizes={cardSizes}
            className="absolute inset-0 size-full"
          />
        )}
        {hasVideo && (
          <span
            className={classNames(
              'absolute grid size-8 place-items-center rounded-full bg-white',
              isFramed ? 'right-[11%] bottom-[15%]' : 'right-2.5 bottom-2.5',
            )}
          >
            <PlayIcon />
            <span className="sr-only">Has a video</span>
          </span>
        )}
      </span>
      <span className="flex flex-col gap-0.5 px-0.5 pt-3.5 leading-snug">
        <span className="text-[17px]">{title}</span>
        <span className="text-base">
          <PriceLine product={product} />
        </span>
      </span>
    </span>
  );
};

export const ProductCard = ({ product }: { product: ProductCardData }) => (
  <Link to={`/item/${product.slug}`} className="block">
    <CardBody product={product} />
  </Link>
);
