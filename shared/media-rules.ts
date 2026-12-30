export const photoWidths = [400, 960, 1600] as const;
export const photoTypes = ['image/webp', 'image/jpeg'] as const;
export const videoTypes = ['video/mp4', 'video/quicktime'] as const;

export const mediaRules = {
  photosPerProduct: 8,
  videosPerProduct: 2,
  photosPerBuilderItem: 1,
  photoFileBytes: 1_000_000,
  photoStorageBytes: 900_000_000,
  originalPhotoBytes: 25_000_000,
  videoBytes: 100_000_000,
  videoSeconds: 60,
  undoSeconds: 604_800,
  pendingSeconds: 86_400,
  videoCreditLimit: 20,
};
