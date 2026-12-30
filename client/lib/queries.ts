import { QueryClient, queryOptions } from '@tanstack/react-query';
import { api, request, RequestError } from './api';

const freshFor = 30_000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: freshFor,
      retry: (failures, error) =>
        failures < 2 && !(error instanceof RequestError && error.status < 500),
    },
  },
});

export const homeQuery = queryOptions({
  queryKey: ['shop', 'home'],
  queryFn: () => request(api.shop.home.$get()),
});

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ['shop', 'product', slug],
    queryFn: () => request(api.shop.products[':slug'].$get({ param: { slug } })),
  });

export const builderItemsQuery = queryOptions({
  queryKey: ['shop', 'builder-items'],
  queryFn: () => request(api.shop['builder-items'].$get()),
});

export const paymentAccountsQuery = queryOptions({
  queryKey: ['shop', 'payment-accounts'],
  queryFn: () => request(api.shop['payment-accounts'].$get()),
});

export type Home = Awaited<ReturnType<NonNullable<typeof homeQuery.queryFn>>>;
export type ProductCardData = Home['products'][number];
export type Promotion = NonNullable<ProductCardData['promotion']>;
export type Media = NonNullable<ProductCardData['cover']>;
export type Category = Home['categories'][number];
export type BuilderItem = Awaited<
  ReturnType<NonNullable<typeof builderItemsQuery.queryFn>>
>[number];
export type ProductDetails = Awaited<
  ReturnType<NonNullable<ReturnType<typeof productQuery>['queryFn']>>
>;
