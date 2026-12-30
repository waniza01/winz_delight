import { beforeEach, describe, expect, it } from 'vitest';
import type { ProductCardData } from '@server/features/catalogue/service';
import { addProduct, readJson, signIn, type Admin } from './support/client';

type Home = { products: ProductCardData[]; banner: { promotion: { themeKey: string } } | null };
type Promotion = { id: number; themeKey: string; status: string };

const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

const eid = {
  name: 'Eid',
  themeKey: 'eid',
  badgeText: 'Eid offer',
  bannerText: '15% off for Eid',
  discountType: 'percent',
  discountValue: 15,
  startsOn: null,
  endsOn: null,
  scope: 'shop',
  targetIds: [],
};

describe('promotions', () => {
  let admin: Admin;
  let promotions: Record<string, number>;

  const themesShown = async () => {
    const { products, banner } = await readJson<Home>('/api/shop/home');
    return {
      cards: products.map(({ promotion }) => promotion?.themeKey ?? 'normal'),
      banner: banner?.promotion.themeKey ?? null,
    };
  };

  const turn = (theme: string, isEnabled: boolean) =>
    admin(`/promotions/${promotions[theme]}`, { method: 'PATCH', body: { isEnabled } });

  const change = (theme: string, changes: object) =>
    admin(`/promotions/${promotions[theme]}`, { method: 'PUT', body: { ...eid, ...changes } });

  const statusOf = async (theme: string) => {
    const list = (await (await admin('/promotions')).json()) as Promotion[];
    return list.find(({ themeKey }) => themeKey === theme)?.status;
  };

  beforeEach(async () => {
    admin = await signIn();
    await addProduct(admin);
    await addProduct(admin, { title: 'Eid basket', categoryId: 3 });
    const list = (await (await admin('/promotions')).json()) as Promotion[];
    promotions = Object.fromEntries(list.map(({ themeKey, id }) => [themeKey, id]));
  });

  it('shows normal cards until the admin switches something on', async () => {
    expect(await themesShown()).toEqual({ cards: ['normal', 'normal'], banner: null });
  });

  it('switches on at once, and back to normal when switched off', async () => {
    await turn('eid', true);
    expect(await themesShown()).toEqual({ cards: ['eid', 'eid'], banner: 'eid' });
    await turn('eid', false);
    expect(await themesShown()).toEqual({ cards: ['normal', 'normal'], banner: null });
  });

  it('never changes the normal price', async () => {
    await turn('eid', true);
    const { products } = await readJson<Home>('/api/shop/home');
    expect(products[0]).toMatchObject({ basePrice: 5000, promotion: { discountValue: 15 } });
  });

  it('uses the one switched on last when two overlap', async () => {
    await turn('eid', true);
    await turn('anniversary', true);
    expect((await themesShown()).cards).toEqual(['anniversary', 'anniversary']);
    await turn('anniversary', false);
    expect((await themesShown()).cards).toEqual(['eid', 'eid']);
  });

  it('can cover only one category or chosen products', async () => {
    await change('eid', { scope: 'categories', targetIds: [3] });
    await turn('eid', true);
    expect((await themesShown()).cards).toEqual(['normal', 'eid']);
    await change('eid', { scope: 'products', targetIds: [1] });
    expect((await themesShown()).cards).toEqual(['eid', 'normal']);
  });

  it('follows start and end dates when the admin sets them', async () => {
    await turn('eid', true);
    await change('eid', { startsOn: day(3), endsOn: day(6) });
    expect((await themesShown()).cards).toEqual(['normal', 'normal']);
    expect(await statusOf('eid')).toBe('scheduled');
    await change('eid', { startsOn: day(-6), endsOn: day(-3) });
    expect((await themesShown()).cards).toEqual(['normal', 'normal']);
    expect(await statusOf('eid')).toBe('ended');
    await change('eid', { startsOn: day(-2), endsOn: day(2) });
    expect((await themesShown()).cards).toEqual(['eid', 'eid']);
  });

  it('refuses a discount of 100% or an end before the start', async () => {
    expect((await change('eid', { discountValue: 100 })).status).toBe(400);
    expect((await change('eid', { startsOn: day(5), endsOn: day(1) })).status).toBe(400);
  });
});
