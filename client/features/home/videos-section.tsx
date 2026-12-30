import { SectionHeading } from '@client/components/section-heading';
import { VideoPlayer } from '@client/components/video-player';
import type { Home } from '@client/lib/queries';

export const VideosSection = ({ videos }: { videos: Home['videos'] }) => (
  <section className="page-width flex flex-col gap-7 section-space md:flex-row md:items-center md:gap-14">
    <div className="md:flex-1">
      <SectionHeading title="Watch them come together">
        Short videos of the icing, the wrapping and the finished order.
      </SectionHeading>
    </div>
    <div className="grid grid-cols-3 gap-2 md:flex-[2.4] md:gap-4.5">
      {videos.map(({ title, video }) => (
        <figure key={video.id} className="flex min-w-0 flex-col gap-2.5">
          <VideoPlayer
            video={video}
            title={title}
            sizes="(min-width: 768px) 230px, 32vw"
            className="aspect-[9/14] w-full rounded-photo"
          />
          <figcaption className="text-base leading-snug">{title}</figcaption>
        </figure>
      ))}
    </div>
  </section>
);
