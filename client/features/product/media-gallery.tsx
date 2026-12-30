import { useState } from 'react';
import { PlayIcon } from '@client/components/icons';
import { Photo } from '@client/components/photo';
import { VideoPlayer } from '@client/components/video-player';
import { classNames } from '@client/lib/class-names';
import type { Media } from '@client/lib/queries';

const mainSizes = '(min-width: 768px) 560px, 95vw';

export const MediaGallery = ({ media, title }: { media: Media[]; title: string }) => {
  const [shownIndex, setShownIndex] = useState(0);
  const shown = media[shownIndex];
  const frame = 'rounded-photo aspect-4/5 w-full';

  return (
    <div className="flex min-w-0 flex-col gap-2.5 md:flex-[1.1]">
      {shown?.kind === 'video' ? (
        <VideoPlayer
          key={shown.id}
          video={shown}
          title={title}
          sizes={mainSizes}
          className={frame}
        />
      ) : (
        <Photo media={shown} alt={title} sizes={mainSizes} className={frame} isPriority />
      )}
      {media.length > 1 && (
        <div className="grid grid-cols-4 gap-2 md:grid-cols-5">
          {media.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.kind} ${index + 1}`}
              aria-pressed={index === shownIndex}
              onClick={() => setShownIndex(index)}
              className={classNames(
                'relative aspect-4/5 overflow-hidden rounded-photo border-2',
                index === shownIndex ? 'border-ink' : 'border-transparent',
              )}
            >
              <Photo media={item} sizes="110px" className="absolute inset-0 size-full" />
              {item.kind === 'video' && (
                <span className="absolute inset-0 m-auto grid size-8 place-items-center rounded-full bg-white">
                  <PlayIcon />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
