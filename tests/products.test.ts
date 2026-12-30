import { beforeEach, describe, expect, it } from 'vitest';
import { mediaService } from '@server/features/media/service';
import type { ProductCardData } from '@server/features/catalogue/service';
import { mediaRules, photoWidths } from '@shared/media-rules';
import { addProduct, cake, readJson, send, signIn, type Admin } from './support/client';
import { testEnv } from './support/environment';

const jpeg = (length = 200) => {
  const bytes = new Uint8Array(length);
  bytes.set([0xff, 0xd8, 0xff]);
  return bytes;
};

const photoForm = (bytes: Uint8Array<ArrayBuffer> = jpeg()) => {
  const form = new FormData();
  form.set(
    'variants',
    JSON.stringify(photoWidths.map((size) => ({ size, width: size, height: size }))),
  );
  photoWidths.forEach((size) => form.set(String(size), new File([bytes], `${size}.jpg`)));
  return form;
};

describe('products', () => {
  let admin: Admin;

  const shopProducts = async () =>
    (await readJson<{ products: ProductCardData[] }>('/api/shop/home')).products;

  const addPhoto = async (productId: number, bytes?: Uint8Array<ArrayBuffer>) =>
    admin(`/products/${productId}/photos`, { method: 'POST', body: photoForm(bytes) });

  const addedPhotoId = async (productId: number) =>
    ((await (await addPhoto(productId)).json()) as { id: number }).id;

  beforeEach(async () => {
    admin = await signIn();
  });

  it('appear in the shop only when visible', async () => {
    const id = await addProduct(admin, { isVisible: false });
    expect(await shopProducts()).toEqual([]);
    await admin(`/products/${id}`, { method: 'PATCH', body: { isVisible: true } });
    expect((await shopProducts()).map(({ title }) => title)).toEqual([cake.title]);
  });

  it('get their own address even with the same name', async () => {
    await addProduct(admin);
    await addProduct(admin);
    const slugs = (await shopProducts()).map(({ slug }) => slug);
    expect(slugs).toEqual(['macaron-drip-cake', 'macaron-drip-cake-2']);
  });

  it('show sizes and flavours on their page', async () => {
    await addProduct(admin);
    expect(await readJson('/api/shop/products/macaron-drip-cake')).toMatchObject({
      sizes: cake.sizes,
      flavours: cake.flavours,
    });
  });

  it('need a price unless customers ask for it', async () => {
    const save = (priceMode: string) =>
      admin('/products', { method: 'POST', body: { ...cake, priceMode, basePrice: null } });
    expect((await save('fixed')).status).toBe(400);
    expect((await save('ask_whatsapp')).status).toBe(201);
  });

  it('leave the shop when deleted and come back when restored', async () => {
    const id = await addProduct(admin);
    await admin(`/products/${id}`, { method: 'DELETE' });
    expect(await shopProducts()).toEqual([]);
    await admin(`/products/${id}/restore`, { method: 'POST' });
    expect(await shopProducts()).toHaveLength(1);
  });

  it('store photos and serve them back', async () => {
    const id = await addProduct(admin);
    expect((await addPhoto(id)).status).toBe(201);
    const [product] = await shopProducts();
    const source = product?.cover?.sources[0];
    const photo = await send(source?.url ?? '');
    expect(photo.status).toBe(200);
    expect(photo.headers.get('content-type')).toBe('image/jpeg');
    expect(photo.headers.get('cache-control')).toContain('immutable');
    await photo.arrayBuffer();
  });

  it('refuse files that are not photos, or are too big', async () => {
    const id = await addProduct(admin);
    expect((await addPhoto(id, new Uint8Array(200))).status).toBe(400);
    expect((await addPhoto(id, jpeg(mediaRules.photoFileBytes + 1))).status).toBe(400);
  });

  it('refuse a photo when storage is full', async () => {
    const id = await addProduct(admin);
    await addPhoto(id);
    await testEnv.database
      .prepare('UPDATE media SET bytes_total = ?')
      .bind(mediaRules.photoStorageBytes)
      .run();
    expect((await addPhoto(id)).status).toBe(507);
  });

  it('keep at most eight photos', async () => {
    const id = await addProduct(admin);
    for (let count = 0; count < mediaRules.photosPerProduct; count += 1) await addPhoto(id);
    expect((await addPhoto(id)).status).toBe(409);
  });

  it('change the cover when photos are reordered', async () => {
    const id = await addProduct(admin);
    const first = await addedPhotoId(id);
    const second = await addedPhotoId(id);
    await admin(`/products/${id}/media-order`, { method: 'PUT', body: { ids: [second, first] } });
    expect((await shopProducts())[0]?.cover?.id).toBe(second);
  });

  it('hide a deleted photo, undo it, and clean it up after a week', async () => {
    const id = await addProduct(admin);
    const photo = await addedPhotoId(id);
    await admin(`/media/${photo}`, { method: 'DELETE' });
    expect((await shopProducts())[0]?.cover).toBeNull();
    await admin(`/media/${photo}/restore`, { method: 'POST' });
    expect((await shopProducts())[0]?.cover?.id).toBe(photo);

    await admin(`/media/${photo}`, { method: 'DELETE' });
    expect(await mediaService(testEnv).cleanUp()).toBe(0);
    await testEnv.database
      .prepare('UPDATE media SET deleted_at = unixepoch() - ?')
      .bind(mediaRules.undoSeconds + 1)
      .run();
    expect(await mediaService(testEnv).cleanUp()).toBe(1);
    expect((await testEnv.photos.list()).keys).toEqual([]);
  });

  it('explain when videos are not set up', async () => {
    const id = await addProduct(admin);
    const response = await admin(`/products/${id}/videos`, {
      method: 'POST',
      body: { type: 'video/mp4', bytes: 1000, seconds: 10 },
    });
    expect(response.status).toBe(503);
  });
});

describe('make your own', () => {
  it('hides an item from customers when the admin switches it off', async () => {
    const admin = await signIn();
    const response = await admin('/builder-items', {
      method: 'POST',
      body: { name: 'Fresh flowers', isAvailable: true },
    });
    const { id } = (await response.json()) as { id: number };
    expect(await readJson('/api/shop/builder-items')).toHaveLength(1);
    await admin(`/builder-items/${id}`, {
      method: 'PUT',
      body: { name: 'Fresh flowers', isAvailable: false },
    });
    expect(await readJson('/api/shop/builder-items')).toEqual([]);
  });
});
