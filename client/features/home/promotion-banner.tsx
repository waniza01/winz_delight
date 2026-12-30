import { formatDay, lastDayBefore } from '@shared/karachi-time';
import { promotionThemes } from '@shared/promotion-themes';
import { Photo } from '@client/components/photo';
import { isWindowShape } from '@client/components/promotion/shapes';
import { themeStyle, WindowFrame } from '@client/components/promotion/window-frame';
import type { Home } from '@client/lib/queries';

const photoSizes = '(min-width: 768px) 310px, 90vw';

export const PromotionBanner = ({ promotion, photo }: NonNullable<Home['banner']>) => {
  const { frame, greeting } = promotionThemes[promotion.themeKey];
  return (
    <section
      aria-label="Current offer"
      style={themeStyle(promotion.themeKey)}
      className="bg-(--surface) text-(--ink)"
    >
      <div className="page-width flex flex-wrap items-center justify-center gap-x-24 gap-y-6 py-9 md:py-13">
        {photo && (
          <div className="relative aspect-[320/368] w-full max-w-[310px] overflow-hidden">
            {isWindowShape(frame) ? (
              <>
                <Photo
                  media={photo}
                  sizes={photoSizes}
                  className="absolute inset-[3%] size-[94%]"
                />
                <WindowFrame shape={frame} height={368} />
              </>
            ) : (
              <Photo media={photo} sizes={photoSizes} className="size-full rounded-photo" />
            )}
          </div>
        )}
        <div className="flex w-full max-w-[520px] flex-col items-start gap-2.5 md:w-auto md:flex-1">
          <p
            lang="ur"
            dir="rtl"
            className="font-urdu text-[clamp(44px,5vw,62px)] leading-[2.1] font-medium text-(--greeting)"
          >
            {greeting}
          </p>
          <h2 className="display-title text-[clamp(34px,4vw,50px)] leading-[1.05]">
            {promotion.bannerText}
          </h2>
          {promotion.endsAt !== null && (
            <p className="text-lg">Until {formatDay(lastDayBefore(promotion.endsAt))}</p>
          )}
        </div>
      </div>
    </section>
  );
};
