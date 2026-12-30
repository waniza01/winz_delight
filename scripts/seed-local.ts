import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { getPlatformProxy } from 'wrangler';
import type { Bindings } from '@server/env';
import { builderRepository } from '@server/features/builder/repository';
import { categoryRepository } from '@server/features/categories/repository';
import type { MediaOwner } from '@server/features/media/repository';
import { mediaService } from '@server/features/media/service';
import { productService } from '@server/features/products/service';
import { randomHex } from '@shared/hex';
import { photoWidths } from '@shared/media-rules';
import { adminStatement } from './support/admin-statement';
import { cakeOptions, sampleBuilderItems, sampleProducts } from './support/sample-catalogue';

const samplesFolder = 'samples';
const loginFile = '.local-admin.json';

const { env, dispose } = await getPlatformProxy<Bindings>();

const resizePhoto = async (path: string, size: (typeof photoWidths)[number]) => {
  const { data, info } = await sharp(path)
    .rotate()
    .resize({ width: size, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  const bytes = new Uint8Array(data).buffer;
  return { size, width: info.width, height: info.height, bytes, type: 'image/webp' };
};

const addPhoto = async (owner: MediaOwner, name: string) => {
  const path = join(samplesFolder, `${name}.jpg`);
  if (!existsSync(path)) return;
  const files = await Promise.all(photoWidths.map((size) => resizePhoto(path, size)));
  await mediaService(env).savePhoto(owner, files);
};

const seedProducts = async () => {
  const categories = await categoryRepository(env.database).list();
  const categoryIds = new Map(categories.map(({ slug, id }) => [slug, id]));

  for (const { category, photos, ...product } of sampleProducts) {
    const hasSizes = category === 'cakes' && product.priceMode === 'starting_from';
    const id = await productService(env).create({
      ...product,
      categoryId: categoryIds.get(category)!,
      flavours: category === 'cakes' ? cakeOptions.flavours : [],
      sizes: hasSizes ? cakeOptions.sizesFrom(product.basePrice!) : [],
      isCustomisable: true,
      isVisible: true,
    });
    for (const photo of photos) await addPhoto({ column: 'product_id', id }, photo);
  }
};

const seedBuilderItems = async () => {
  for (const { name, photo } of sampleBuilderItems) {
    const id = await builderRepository(env.database).create({ name, isAvailable: true });
    await addPhoto({ column: 'builder_item_id', id }, photo);
  }
};

const seedAdmin = async () => {
  const account = { username: 'winz', password: randomHex(8) };
  const statement = await adminStatement({ ...account, pepper: env.passwordPepper });
  await env.database.batch(
    statement
      .split(/;\s*/)
      .filter(Boolean)
      .map((part) => env.database.prepare(part)),
  );
  writeFileSync(loginFile, `${JSON.stringify(account, null, 2)}\n`, { mode: 0o600 });
};

try {
  const existing = await productService(env).list();
  if (existing.length === 0) {
    await seedProducts();
    await seedBuilderItems();
  }
  await seedAdmin();
  console.log(`Sample shop is ready. The local admin login is in ${loginFile}`);
} finally {
  await dispose();
}
