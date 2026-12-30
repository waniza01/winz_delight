import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { themeStyle } from '@client/components/promotion/window-frame';
import { homeQuery, productQuery } from '@client/lib/queries';
import { DetailsStep } from './details-step';
import { MediaGallery } from './media-gallery';
import { firstChoices, type OrderChoices } from './order';
import { OrderStep } from './order-step';

const backLink = 'inline-block leading-[52px]';

export const ProductPage = () => {
  const { slug = '' } = useParams();
  const { data: product } = useSuspenseQuery(productQuery(slug));
  const { settings } = useSuspenseQuery(homeQuery).data;
  const [choices, setChoices] = useState(() => firstChoices(product));
  const [isOrdering, setIsOrdering] = useState(false);

  const change = (changes: Partial<OrderChoices>) =>
    setChoices((current) => ({ ...current, ...changes }));

  const goTo = (ordering: boolean) => {
    setIsOrdering(ordering);
    window.scrollTo({ top: 0 });
  };

  const { promotion } = product;

  return (
    <div style={promotion ? themeStyle(promotion.themeKey) : undefined}>
      <title>{`${product.title} | ${settings.shopName}`}</title>
      {promotion?.bannerText && (
        <p className="bg-(--surface) px-5 py-2.5 text-center text-base text-(--ink)">
          {promotion.bannerText}
        </p>
      )}
      <div className="page-width pb-14">
        {isOrdering ? (
          <>
            <button type="button" className={backLink} onClick={() => goTo(false)}>
              &larr; Change details
            </button>
            <OrderStep
              product={product}
              choices={choices}
              onChange={change}
              whatsappNumber={settings.whatsappNumber}
            />
          </>
        ) : (
          <>
            <Link to="/" className={backLink}>
              &larr; {settings.shopName}
            </Link>
            <div className="flex flex-col gap-7 md:flex-row md:gap-16">
              <MediaGallery media={product.media} title={product.title} />
              <DetailsStep
                product={product}
                choices={choices}
                onChange={change}
                onContinue={() => goTo(true)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
