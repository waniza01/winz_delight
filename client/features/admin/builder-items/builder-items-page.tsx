import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { builderItemInput, type BuilderItemInput } from '@shared/schemas/builder';
import { Button, TextButton } from '@client/components/button';
import { TextField } from '@client/components/field';
import { Photo } from '@client/components/photo';
import { Switch } from '@client/components/switch';
import { api, request } from '@client/lib/api';
import { notify } from '@client/lib/notifications';
import { preparePhoto } from '@client/lib/photo-files';
import { uploadForm } from '@client/lib/upload';
import { adminBuilderItemsQuery, useAction, type AdminBuilderItem } from '../admin-queries';
import { FileButton } from '../file-button';
import { PageTitle } from '../page-title';
import { acceptedPhotos } from '../products/media-uploads';

const itemCall = (id: number) => ({ param: { id: String(id) } });

const ItemCard = ({ item }: { item: AdminBuilderItem }) => {
  const { id, name, isAvailable, photo } = item;
  const { mutate: update } = useAction((json: BuilderItemInput) =>
    request(api.admin['builder-items'][':id'].$put({ ...itemCall(id), json })),
  );
  const { mutate: remove } = useAction(
    () => request(api.admin['builder-items'][':id'].$delete(itemCall(id))),
    () => notify(`${name} was deleted`),
  );
  const { mutate: changePhoto, isPending } = useAction(async ([file]: File[]) => {
    if (!file) return;
    await uploadForm({
      url: `/api/admin/builder-items/${id}/photo`,
      form: await preparePhoto(file),
      onProgress: () => undefined,
    });
  });

  return (
    <li className="overflow-hidden rounded-xl bg-white">
      <Photo
        media={photo}
        sizes="260px"
        className={`aspect-5/4 w-full ${isAvailable ? '' : 'opacity-45'}`}
      />
      <div className="flex items-center justify-between gap-2 py-2.5 pr-2 pl-3.5">
        <p className="leading-snug">
          <span className="block font-medium">{name}</span>
          <span className="block text-[15px] text-muted">
            {isAvailable ? 'Available' : 'Hidden'}
          </span>
        </p>
        <Switch
          label={`Let customers choose ${name}`}
          isOn={isAvailable}
          onChange={(isOn) => update({ name, isAvailable: isOn })}
        />
      </div>
      <div className="flex items-center gap-3 px-3.5 pb-3.5">
        <FileButton accept={acceptedPhotos} onPick={changePhoto} className="flex-1 py-1">
          {isPending ? 'Uploading' : photo ? 'Change photo' : 'Add photo'}
        </FileButton>
        <TextButton aria-label={`Delete ${name}`} onClick={() => remove(undefined)}>
          Delete
        </TextButton>
      </div>
    </li>
  );
};

export const BuilderItemsPage = () => {
  const { data: items } = useSuspenseQuery(adminBuilderItemsQuery);
  const [name, setName] = useState('');
  const { mutate: create, isPending } = useAction(
    (json: BuilderItemInput) => request(api.admin['builder-items'].$post({ json })),
    () => setName(''),
  );

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const input = builderItemInput.safeParse({ name, isAvailable: true });
    if (input.success) create(input.data);
  };

  return (
    <>
      <PageTitle title="Make your own" />
      <p className="max-w-[48em] text-muted">
        Things customers can put in their basket, bouquet or box. Switch one off when you have run
        out.
      </p>
      <form onSubmit={add} className="flex max-w-[560px] items-end gap-3">
        <div className="flex-1">
          <TextField
            label="New item"
            placeholder="Bangles"
            maxLength={40}
            value={name}
            onChange={({ target }) => setName(target.value)}
          />
        </div>
        <Button type="submit" disabled={!name.trim() || isPending}>
          Add item
        </Button>
      </form>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-4.5">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </ul>
    </>
  );
};
