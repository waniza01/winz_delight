import { classNames } from '@client/lib/class-names';
import type { Media } from '@client/lib/queries';

type Props = {
  media: Media | null | undefined;
  alt?: string;
  sizes: string;
  className?: string;
  isPriority?: boolean;
};

export const Photo = ({ media, alt = '', sizes, className, isPriority = false }: Props) => {
  const sources = media?.sources ?? [];
  if (!media || sources.length === 0) {
    return (
      <span
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        className={classNames(
          'grid place-items-center bg-blush font-display text-large text-outline',
          className,
        )}
      >
        Winz Delight
      </span>
    );
  }
  return (
    <img
      src={sources[0]?.url}
      srcSet={sources.map(({ url, width }) => `${url} ${width}w`).join(', ')}
      sizes={sizes}
      alt={media.alt || alt}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      loading={isPriority ? 'eager' : 'lazy'}
      decoding="async"
      className={classNames('bg-blush object-cover', className)}
    />
  );
};
