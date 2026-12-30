import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { catalogueService } from './service';

const setContent = (value: string) => ({
  element: (element: RewrittenElement) => void element.setAttribute('content', value),
});

export const linkPreview = new Hono<AppEnv>().get('/:slug', async (context) => {
  const page = await context.env.assets.fetch(new URL('/', context.req.url));
  const response = new Response(page.body as unknown as ReadableStream, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
  const product = await catalogueService(context.env)
    .readProduct(context.req.param('slug'))
    .catch(() => null);
  if (!product) return response;

  const photo = product.cover?.sources.at(1)?.url;
  const rewriter = new HTMLRewriter()
    .on('title', { element: (element) => void element.setInnerContent(product.title) })
    .on('meta[property="og:title"]', setContent(product.title))
    .on(
      'meta[name="description"], meta[property="og:description"]',
      setContent(product.description),
    );
  if (photo) {
    rewriter.on('meta[property="og:image"]', setContent(new URL(photo, context.req.url).href));
  }
  return rewriter.transform(response);
});
