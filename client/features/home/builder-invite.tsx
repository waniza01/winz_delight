import { useSuspenseQuery } from '@tanstack/react-query';
import { ButtonLink } from '@client/components/button';
import { Photo } from '@client/components/photo';
import { SectionHeading } from '@client/components/section-heading';
import { builderItemsQuery } from '@client/lib/queries';

const photosShown = 4;

export const BuilderInvite = () => {
  const { data: items } = useSuspenseQuery(builderItemsQuery);
  if (items.length === 0) return null;
  const pictured = items.filter(({ photo }) => photo).slice(0, photosShown);
  const names = items.map(({ name }) => name.toLowerCase()).join(', ');

  return (
    <section className="mt-7 bg-blush md:mt-12">
      <div className="page-width flex flex-col items-center gap-8 section-space md:flex-row md:gap-20">
        {pictured.length > 0 && (
          <div className="grid w-full grid-cols-2 gap-2.5 md:flex-1">
            {pictured.map(({ id, photo }) => (
              <Photo
                key={id}
                media={photo}
                sizes="(min-width: 768px) 260px, 45vw"
                className="aspect-square w-full rounded-photo"
              />
            ))}
          </div>
        )}
        <div className="flex w-full flex-col items-start gap-5 md:flex-1">
          <SectionHeading title="Make your own basket or bouquet">
            Choose from {names}, or ask us to find something else. Tell us your budget and we put it
            together.
          </SectionHeading>
          <ButtonLink to="/make-your-own">Start making yours</ButtonLink>
        </div>
      </div>
    </section>
  );
};
