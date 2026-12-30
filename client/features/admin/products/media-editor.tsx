import { useState } from 'react';
import { Button } from '@client/components/button';
import { Photo } from '@client/components/photo';
import { api, request } from '@client/lib/api';
import { classNames } from '@client/lib/class-names';
import { notify } from '@client/lib/notifications';
import { queryClient, type Media } from '@client/lib/queries';
import { showFailure, useAction } from '../admin-queries';
import { FileButton } from '../file-button';
import { acceptedFiles, uploadMedia } from './media-uploads';

const mediaCall = (id: number) => ({ param: { id: String(id) } });

const moveTo = (ids: number[], id: number, position: number) => {
  const others = ids.filter((item) => item !== id);
  return [...others.slice(0, position), id, ...others.slice(position)];
};

export const MediaEditor = ({ productId, media }: { productId: number; media: Media[] }) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const ids = media.map(({ id }) => id);
  const position = Math.max(0, ids.indexOf(selectedId ?? -1));
  const selected = media[position];

  const { mutate: reorder } = useAction((order: number[]) =>
    request(
      api.admin.products[':id']['media-order'].$put({
        ...mediaCall(productId),
        json: { ids: order },
      }),
    ),
  );
  const { mutate: restore } = useAction((id: number) =>
    request(api.admin.media[':id'].restore.$post(mediaCall(id))),
  );
  const { mutate: remove } = useAction(
    (id: number) => request(api.admin.media[':id'].$delete(mediaCall(id))),
    (_, id) => notify('Deleted', { label: 'Undo', run: () => restore(id) }),
  );

  const addFiles = async (files: File[]) => {
    try {
      for (const [index, file] of files.entries()) {
        await uploadMedia(productId, file, (fraction) =>
          setProgress(`${index + 1} of ${files.length}: ${Math.round(fraction * 100)}%`),
        );
      }
      if (files.length > 0) notify('Uploaded. New photos can take a minute to show everywhere.');
    } catch (error) {
      showFailure(error as Error);
    } finally {
      setProgress(null);
      await queryClient.invalidateQueries();
    }
  };

  return (
    <section aria-label="Photos and videos" className="flex flex-col gap-2.5">
      <h2 className="text-[15px] font-medium">Photos and videos</h2>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {media.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Select ${item.kind} ${index + 1}`}
            aria-pressed={item.id === selected?.id}
            onClick={() => setSelectedId(item.id)}
            className={classNames(
              'relative aspect-4/5 overflow-hidden rounded-md border-[3px]',
              item.id === selected?.id ? 'border-ink' : 'border-transparent',
            )}
          >
            <Photo media={item} sizes="160px" className="absolute inset-0 size-full" />
            {(index === 0 || item.kind === 'video') && (
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink px-2.5 text-[13px] leading-6 font-medium text-white">
                {index === 0 ? 'Cover' : 'Video'}
              </span>
            )}
          </button>
        ))}
        {progress ? (
          <p
            role="status"
            className="grid aspect-4/5 place-items-center rounded-md bg-blush p-2 text-center text-[15px]"
          >
            Uploading {progress}
          </p>
        ) : (
          <FileButton accept={acceptedFiles} onPick={addFiles} isMultiple className="aspect-4/5">
            Add photo or video
          </FileButton>
        )}
      </div>
      {selected && (
        <div className="flex flex-wrap gap-2">
          <Button
            look="outline"
            size="small"
            disabled={position === 0}
            onClick={() => reorder(moveTo(ids, selected.id, 0))}
          >
            Make cover
          </Button>
          <Button
            look="outline"
            size="small"
            disabled={position === 0}
            onClick={() => reorder(moveTo(ids, selected.id, position - 1))}
          >
            Move left
          </Button>
          <Button look="danger" size="small" onClick={() => remove(selected.id)}>
            Delete
          </Button>
        </div>
      )}
    </section>
  );
};
