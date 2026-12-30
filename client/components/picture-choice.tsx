import { classNames } from '@client/lib/class-names';
import type { Media } from '@client/lib/queries';
import { TickIcon } from './icons';
import { Photo } from './photo';

type Props = { name: string; photo: Media | null; isSelected: boolean; onPick: () => void };

export const PictureChoice = ({ name, photo, isSelected, onPick }: Props) => (
  <button
    type="button"
    aria-pressed={isSelected}
    onClick={onPick}
    className="flex min-w-0 flex-col gap-2 text-left leading-snug"
  >
    <span
      className={classNames(
        'relative block aspect-square w-full overflow-hidden rounded-md border-[3px]',
        isSelected ? 'border-ink' : 'border-transparent',
      )}
    >
      <Photo
        media={photo}
        sizes="(min-width: 768px) 180px, 45vw"
        className="absolute inset-0 size-full"
      />
      {isSelected && (
        <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-ink text-white">
          <TickIcon />
        </span>
      )}
    </span>
    <span className={isSelected ? 'font-medium' : undefined}>{name}</span>
  </button>
);
