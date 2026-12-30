import { useState } from 'react';
import type { Media } from '@client/lib/queries';
import { classNames } from '@client/lib/class-names';
import { PlayIcon } from './icons';
import { Photo } from './photo';

type Props = { video: Media; title: string; sizes: string; className?: string };

export const VideoPlayer = ({ video, title, sizes, className }: Props) => {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying && video.videoUrl) {
    return (
      <video
        src={video.videoUrl}
        poster={video.sources[0]?.url}
        className={classNames('bg-blush object-cover', className)}
        aria-label={title}
        autoPlay
        muted
        playsInline
        controls
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`Play video: ${title}`}
      className={classNames('relative block overflow-hidden', className)}
    >
      <Photo media={video} sizes={sizes} className="absolute inset-0 size-full" />
      <span className="absolute inset-0 m-auto grid size-14 place-items-center rounded-full bg-white">
        <PlayIcon size={22} />
      </span>
    </button>
  );
};
