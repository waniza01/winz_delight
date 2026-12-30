import { mediaRules } from '@shared/media-rules';
import type { Bindings } from '../../env';
import { presentMedia } from '../media/presenter';
import { mediaRepository } from '../media/repository';
import { mediaService } from '../media/service';
import { builderRepository } from './repository';

export const builderService = (env: Bindings) => {
  const media = mediaRepository(env.database);

  return {
    list: async () => {
      const [items, files] = await Promise.all([
        builderRepository(env.database).list(),
        media.listReady('builder_item_id'),
      ]);
      const photos = new Map(files.map((file) => [file.builderItemId, presentMedia(env)(file)]));
      return items.map((item) => ({ ...item, photo: photos.get(item.id) ?? null }));
    },

    replacePhoto: async (itemId: number, form: FormData) => {
      const owner = { column: 'builder_item_id', id: itemId } as const;
      const previous = await media.listReady(owner.column, itemId);
      const limit = mediaRules.photosPerBuilderItem + previous.length;
      const id = await mediaService(env).addPhoto(owner, form, limit);
      await Promise.all(previous.map((photo) => media.setDeleted(photo.id, true)));
      return id;
    },
  };
};
