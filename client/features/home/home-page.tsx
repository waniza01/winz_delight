import { useSuspenseQuery } from '@tanstack/react-query';
import { homeQuery } from '@client/lib/queries';
import { BuilderInvite } from './builder-invite';
import { CategorySection } from './category-section';
import { Hero } from './hero';
import { HowToOrder } from './how-to-order';
import { PromotionBanner } from './promotion-banner';
import { VideosSection } from './videos-section';

export const HomePage = () => {
  const { categories, products, banner, videos } = useSuspenseQuery(homeQuery).data;
  const sections = categories
    .map((category) => ({
      category,
      items: products.filter(({ categoryId }) => categoryId === category.id),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <>
      <Hero categories={sections.map(({ category }) => category)} products={products} />
      {banner && <PromotionBanner {...banner} />}
      {sections.map(({ category, items }) => (
        <CategorySection key={category.id} category={category} products={items} />
      ))}
      <BuilderInvite />
      {videos.length > 0 && <VideosSection videos={videos} />}
      <HowToOrder />
    </>
  );
};
