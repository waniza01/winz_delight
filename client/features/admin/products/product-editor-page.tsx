import { useSuspenseQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import type { ProductInput } from '@shared/schemas/product';
import { TextButton } from '@client/components/button';
import { api, request } from '@client/lib/api';
import { notify } from '@client/lib/notifications';
import { categoriesQuery, productEditorQuery, useAction } from '../admin-queries';
import { PageTitle } from '../page-title';
import { MediaEditor } from './media-editor';
import { ProductForm } from './product-form';

const listPath = '/admin/products';

const EditorShell = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="flex w-full max-w-[640px] flex-col gap-5">
    <Link to={listPath} className="self-start leading-11">
      &larr; Products
    </Link>
    <PageTitle title={title} />
    {children}
  </div>
);

export const NewProductPage = () => {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const navigate = useNavigate();
  const { mutateAsync: create } = useAction(
    (json: ProductInput) => request(api.admin.products.$post({ json })),
    ({ id }) => {
      notify('Saved. Now add the photos.');
      void navigate(`${listPath}/${id}`, { replace: true });
    },
  );

  return (
    <EditorShell title="Add product">
      <ProductForm
        values={{
          title: '',
          categoryId: categories[0]?.id ?? 0,
          description: '',
          priceMode: 'fixed',
          basePrice: null,
          flavours: [],
          sizes: [],
          isCustomisable: true,
          isVisible: true,
        }}
        categories={categories}
        submitLabel="Save and add photos"
        onSubmit={(input) => create(input).catch(() => undefined)}
      />
    </EditorShell>
  );
};

export const EditProductPage = () => {
  const { id = '' } = useParams();
  const { data: product } = useSuspenseQuery(productEditorQuery(id));
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const navigate = useNavigate();
  const call = { param: { id } };

  const { mutateAsync: save } = useAction(
    (json: ProductInput) => request(api.admin.products[':id'].$put({ ...call, json })),
    () => notify('Saved'),
  );
  const { mutate: restore } = useAction(() =>
    request(api.admin.products[':id'].restore.$post(call)),
  );
  const { mutate: remove } = useAction(
    async () => {
      await request(api.admin.products[':id'].$delete(call));
      await navigate(listPath);
    },
    () => notify(`${product.title} was deleted`, { label: 'Undo', run: () => restore(undefined) }),
  );

  return (
    <EditorShell title={product.title}>
      <MediaEditor productId={product.id} media={product.media} />
      <ProductForm
        values={product}
        categories={categories}
        submitLabel="Save product"
        onSubmit={(input) => save(input).catch(() => undefined)}
      />
      <TextButton className="self-start" onClick={() => remove(undefined)}>
        Delete this product
      </TextButton>
    </EditorShell>
  );
};
