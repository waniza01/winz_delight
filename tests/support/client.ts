import { app } from '@server/app';
import { hashProof } from '@server/features/auth/service';
import { testEnv } from './environment';

export const origin = 'https://shop.test';
export const correctProof = 'a'.repeat(64);

type Options = { method?: string; body?: unknown; headers?: Record<string, string> };

export const send = async (path: string, options: Options = {}) => {
  const { method = 'GET', body, headers = {} } = options;
  const isForm = body instanceof FormData;
  const response = await app.request(
    `${origin}${path}`,
    {
      method,
      headers: {
        origin,
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      ...(body ? { body: isForm ? body : JSON.stringify(body) } : {}),
    },
    testEnv,
  );
  return response;
};

export const readJson = async <Result>(path: string) => (await (await send(path)).json()) as Result;

export const createAdmin = async () => {
  await testEnv.database
    .prepare(
      "INSERT INTO admin_users (username, password_scheme, password_salt, password_hash) VALUES ('owner', 'test', 'real-salt', ?)",
    )
    .bind(await hashProof(testEnv, correctProof))
    .run();
};

export const signIn = async () => {
  await createAdmin();
  const response = await send('/api/auth/login', {
    method: 'POST',
    body: { username: 'owner', proof: correctProof },
  });
  const cookie = response.headers.get('set-cookie')?.split(';')[0] ?? '';
  return (path: string, options: Options = {}) =>
    send(`/api/admin${path}`, { ...options, headers: { cookie, ...options.headers } });
};

export type Admin = Awaited<ReturnType<typeof signIn>>;

export const cake = {
  title: 'Macaron drip cake',
  categoryId: 1,
  description: 'Striped cream icing',
  priceMode: 'starting_from',
  basePrice: 5000,
  flavours: ['Vanilla'],
  sizes: [
    { label: '2 pound', price: 5000 },
    { label: '4 pound', price: 9000 },
  ],
  isCustomisable: true,
  isVisible: true,
};

export const addProduct = async (admin: Admin, changes: Partial<typeof cake> = {}) => {
  const response = await admin('/products', { method: 'POST', body: { ...cake, ...changes } });
  return ((await response.json()) as { id: number }).id;
};
