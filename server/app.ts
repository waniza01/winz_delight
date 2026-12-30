import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { AppEnv } from './env';
import { authRoutes } from './features/auth/routes';
import { builderRoutes } from './features/builder/routes';
import { linkPreview } from './features/catalogue/link-preview';
import { catalogueRoutes } from './features/catalogue/routes';
import { categoryRoutes } from './features/categories/routes';
import { mediaAdminRoutes, mediaFiles } from './features/media/routes';
import { productRoutes } from './features/products/routes';
import { promotionRoutes } from './features/promotions/routes';
import { settingsRoutes } from './features/settings/routes';
import { requireAdmin } from './middleware/require-admin';
import { sameOrigin } from './middleware/same-origin';

const adminRoutes = new Hono<AppEnv>()
  .use(requireAdmin)
  .route('/products', productRoutes)
  .route('/categories', categoryRoutes)
  .route('/media', mediaAdminRoutes)
  .route('/builder-items', builderRoutes)
  .route('/promotions', promotionRoutes)
  .route('/settings', settingsRoutes);

const apiRoutes = new Hono<AppEnv>()
  .use(sameOrigin)
  .route('/shop', catalogueRoutes)
  .route('/auth', authRoutes)
  .route('/admin', adminRoutes);

export const app = new Hono<AppEnv>()
  .route('/api', apiRoutes)
  .route('/media', mediaFiles)
  .route('/item', linkPreview)
  .notFound((context) => context.json({ message: 'This page was not found' }, 404))
  .onError((error, context) => {
    if (error instanceof HTTPException) {
      return context.json({ message: error.message }, error.status);
    }
    console.error(error);
    return context.json({ message: 'Something went wrong. Please try again.' }, 500);
  });

export type App = typeof app;
