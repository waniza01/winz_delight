import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { describePrice } from '@shared/pricing';
import { ButtonLink } from '@client/components/button';
import { SelectField, TextField } from '@client/components/field';
import { Photo } from '@client/components/photo';
import { Switch } from '@client/components/switch';
import { api, request } from '@client/lib/api';
import { categoriesQuery, productsQuery, useAction, type AdminProduct } from '../admin-queries';
import { PageTitle } from '../page-title';

const count = (total: number, word: string) =>
  total > 0 && `${total} ${word}${total === 1 ? '' : 's'}`;

const describeMedia = ({ photoCount, videoCount }: AdminProduct) =>
  [count(photoCount, 'photo'), count(videoCount, 'video')].filter(Boolean).join(', ') ||
  'No photos yet';

const headings = ['Product', 'Category', 'Price', 'Photos, videos', 'In shop', ''];

export const ProductsPage = () => {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const { mutate: setVisible } = useAction(
    ({ id, isVisible }: { id: number; isVisible: boolean }) =>
      request(api.admin.products[':id'].$patch({ param: { id: String(id) }, json: { isVisible } })),
  );

  const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));
  const shown = products.filter(
    (product) =>
      (!categoryId || product.categoryId === Number(categoryId)) &&
      product.title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <PageTitle title="Products">
        <ButtonLink to="/admin/products/new">Add product</ButtonLink>
      </PageTitle>
      <div className="grid gap-3.5 sm:grid-cols-[2fr_1fr]">
        <TextField
          label="Search"
          type="search"
          placeholder="Name of the product"
          value={search}
          onChange={({ target }) => setSearch(target.value)}
        />
        <SelectField
          label="Category"
          value={categoryId}
          onChange={({ target }) => setCategoryId(target.value)}
        >
          <option value="">All</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
      </div>
      {shown.length === 0 ? (
        <p>
          {products.length === 0
            ? 'No products yet. Add your first one.'
            : 'No product matches. Clear the search or choose another category.'}
        </p>
      ) : (
        <div className="relative overflow-x-auto rounded-xl bg-white">
          <table className="w-full min-w-[820px] text-left text-base">
            <thead>
              <tr className="text-[15px] text-muted">
                {headings.map((heading) => (
                  <th key={heading} scope="col" className="px-3.5 py-3 font-medium">
                    {heading || <span className="sr-only">Edit</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((product) => (
                <tr key={product.id} className="border-t border-rose/60 *:px-3.5 *:py-2.5">
                  <th scope="row" className="font-medium">
                    <span className="flex items-center gap-3">
                      <Photo
                        media={product.cover}
                        sizes="52px"
                        className="h-16 w-13 flex-none overflow-hidden rounded-photo text-[0px]"
                      />
                      {product.title}
                    </span>
                  </th>
                  <td>{categoryNames.get(product.categoryId)}</td>
                  <td>{describePrice(product, null).current}</td>
                  <td>{describeMedia(product)}</td>
                  <td>
                    <Switch
                      label={`Show ${product.title} in the shop`}
                      isOn={product.isVisible}
                      onChange={(isVisible) => setVisible({ id: product.id, isVisible })}
                    />
                  </td>
                  <td>
                    <Link
                      to={`/admin/products/${product.id}`}
                      aria-label={`Edit ${product.title}`}
                      className="inline-block leading-11 font-medium text-wine underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
