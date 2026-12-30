import { ButtonLink } from '@client/components/button';
import { Photo } from '@client/components/photo';
import { classNames } from '@client/lib/class-names';
import type { Category, ProductCardData } from '@client/lib/queries';

const columnHeights = [
  'h-[clamp(210px,37vw,480px)]',
  'h-[clamp(180px,31vw,400px)]',
  'h-[clamp(230px,41vw,530px)]',
];

type Props = { categories: Category[]; products: ProductCardData[] };

const coverOf = (products: ProductCardData[], categoryId: number) =>
  products.findLast((product) => product.categoryId === categoryId && product.cover)?.cover;

export const Hero = ({ categories, products }: Props) => (
  <section className="page-width flex flex-col-reverse items-center gap-8 pt-4 pb-12 md:flex-row md:gap-16 md:pt-7 md:pb-20">
    <div className="flex w-full flex-col items-start gap-5 md:flex-1">
      <h1 className="display-title text-[clamp(44px,5.1vw,68px)] leading-[0.98]">
        Cakes, bouquets and baskets, just as you imagine them
      </h1>
      <p className="max-w-[30em] text-lg text-muted">
        Custom cakes and cupcakes baked to order, and flower, chocolate and Eid baskets filled with
        whatever you choose.
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <ButtonLink to={`#${categories[0]?.slug ?? ''}`}>See what we make</ButtonLink>
        <ButtonLink to="/make-your-own" look="outline">
          Make your own
        </ButtonLink>
      </div>
    </div>
    <div className="grid w-full grid-cols-3 items-end gap-2 md:flex-[1.35] md:gap-4">
      {categories.slice(0, columnHeights.length).map(({ id, name, slug }, index) => (
        <a key={id} href={`#${slug}`} className="flex min-w-0 flex-col gap-2.5">
          <Photo
            media={coverOf(products, id)}
            sizes="(min-width: 768px) 220px, 32vw"
            className={classNames('w-full rounded-photo', columnHeights[index])}
            isPriority
          />
          <span className="min-h-[2.5em] display-title text-[clamp(19px,2.2vw,28px)] leading-tight font-semibold">
            {name}
          </span>
        </a>
      ))}
    </div>
  </section>
);
