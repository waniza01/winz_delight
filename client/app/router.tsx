import { createBrowserRouter, Navigate } from 'react-router';
import { Loading } from '@client/components/status';
import { BuilderPage } from '@client/features/builder/builder-page';
import { HomePage } from '@client/features/home/home-page';
import { ProductPage } from '@client/features/product/product-page';
import { NotFoundPage } from './not-found-page';
import { ShopLayout } from './shop-layout';

type AdminPages = typeof import('./admin-pages');

const adminPage = (name: keyof AdminPages) => async () => {
  const pages = await import('./admin-pages');
  return { Component: pages[name] };
};

export const router = createBrowserRouter([
  {
    HydrateFallback: Loading,
    children: [
      {
        Component: ShopLayout,
        children: [
          { index: true, Component: HomePage },
          { path: 'item/:slug', Component: ProductPage },
          { path: 'make-your-own', Component: BuilderPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
      { path: 'admin/login', lazy: adminPage('LoginPage') },
      {
        path: 'admin',
        lazy: adminPage('AdminLayout'),
        children: [
          { index: true, element: <Navigate to="/admin/products" replace /> },
          { path: 'products', lazy: adminPage('ProductsPage') },
          { path: 'products/new', lazy: adminPage('NewProductPage') },
          { path: 'products/:id', lazy: adminPage('EditProductPage') },
          { path: 'make-your-own', lazy: adminPage('BuilderItemsPage') },
          { path: 'promotions', lazy: adminPage('PromotionsPage') },
          { path: 'settings', lazy: adminPage('SettingsPage') },
        ],
      },
    ],
  },
]);
