import { useState } from 'react';
import { TextButton } from '@client/components/button';
import { ProductCard } from '@client/components/product-card';
import { SectionHeading } from '@client/components/section-heading';
import type { Category, ProductCardData } from '@client/lib/queries';

const shownAtFirst = 4;

type Props = { category: Category; products: ProductCardData[] };

export const CategorySection = ({ category, products }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const shown = isOpen ? products : products.slice(0, shownAtFirst);

  return (
    <section id={category.slug} className="page-width pt-11 pb-5 md:pt-17 md:pb-8">
      <SectionHeading
        title={category.name}
        action={
          products.length > shownAtFirst && (
            <TextButton aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? 'Show fewer' : `See all ${products.length}`}
            </TextButton>
          )
        }
      >
        {category.summary}
      </SectionHeading>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:mt-9 md:grid-cols-4 md:gap-x-6.5 md:gap-y-11">
        {shown.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
