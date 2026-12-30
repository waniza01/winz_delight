import { queryOptions, useMutation } from '@tanstack/react-query';
import { api, request } from '@client/lib/api';
import { notify } from '@client/lib/notifications';
import { queryClient } from '@client/lib/queries';

export const sessionQuery = queryOptions({
  queryKey: ['admin', 'session'],
  queryFn: () => request(api.auth.session.$get()),
  retry: false,
});

export const productsQuery = queryOptions({
  queryKey: ['admin', 'products'],
  queryFn: () => request(api.admin.products.$get()),
});

export const productEditorQuery = (id: string) =>
  queryOptions({
    queryKey: ['admin', 'product', id],
    queryFn: () => request(api.admin.products[':id'].$get({ param: { id } })),
  });

export const categoriesQuery = queryOptions({
  queryKey: ['admin', 'categories'],
  queryFn: () => request(api.admin.categories.$get()),
});

export const promotionsQuery = queryOptions({
  queryKey: ['admin', 'promotions'],
  queryFn: () => request(api.admin.promotions.$get()),
});

export const adminBuilderItemsQuery = queryOptions({
  queryKey: ['admin', 'builder-items'],
  queryFn: () => request(api.admin['builder-items'].$get()),
});

export const settingsQuery = queryOptions({
  queryKey: ['admin', 'settings'],
  queryFn: () => request(api.admin.settings.$get()),
});

type ListItem<Query extends { queryFn?: unknown }> = Query['queryFn'] extends
  ((...input: never[]) => Promise<(infer Item)[]> | (infer Item)[]) | undefined
  ? Item
  : never;

export type AdminProduct = ListItem<typeof productsQuery>;
export type AdminPromotion = ListItem<typeof promotionsQuery>;
export type AdminBuilderItem = ListItem<typeof adminBuilderItemsQuery>;

export const showFailure = (error: Error) => notify(error.message);

export const useAction = <Input, Result>(
  run: (input: Input) => Promise<Result>,
  onDone?: (result: Result, input: Input) => void,
) =>
  useMutation({
    mutationFn: run,
    onSuccess: async (result, input) => {
      await queryClient.invalidateQueries();
      onDone?.(result, input);
    },
    onError: showFailure,
  });
