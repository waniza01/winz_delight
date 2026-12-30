import { describe, expect, it } from 'vitest';
import { cake, correctProof, createAdmin, readJson, send, signIn } from './support/client';

const login = (proof: string, headers = {}) =>
  send('/api/auth/login', { method: 'POST', body: { username: 'owner', proof }, headers });

describe('login', () => {
  it('signs in with the right password and sets a protected cookie', async () => {
    await createAdmin();
    const response = await login(correctProof);
    const cookie = response.headers.get('set-cookie') ?? '';
    expect(response.status).toBe(200);
    for (const rule of ['__Host-session=', 'HttpOnly', 'Secure', 'SameSite=Strict']) {
      expect(cookie).toContain(rule);
    }
  });

  it('stops after five wrong passwords, even with the right one', async () => {
    await createAdmin();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect((await login('b'.repeat(64))).status).toBe(401);
    }
    expect((await login(correctProof)).status).toBe(429);
  });

  it('does not reveal which user names exist', async () => {
    const ask = async () => {
      const response = await send('/api/auth/salt', {
        method: 'POST',
        body: { username: 'ghost' },
      });
      return { status: response.status, ...((await response.json()) as { salt: string }) };
    };
    const first = await ask();
    expect(first.status).toBe(200);
    expect(first.salt).toHaveLength(32);
    expect(await ask()).toEqual(first);
  });

  it('forgets the session after signing out', async () => {
    await createAdmin();
    const cookie = (await login(correctProof)).headers.get('set-cookie')?.split(';')[0] ?? '';
    const session = () => send('/api/auth/session', { headers: { cookie } });
    expect((await session()).status).toBe(200);
    await send('/api/auth/logout', { method: 'POST', headers: { cookie } });
    expect((await session()).status).toBe(401);
  });
});

describe('admin protection', () => {
  const protectedCalls = [
    ['GET', '/products'],
    ['POST', '/products'],
    ['PATCH', '/products/1'],
    ['DELETE', '/products/1'],
    ['POST', '/products/1/photos'],
    ['DELETE', '/media/1'],
    ['GET', '/promotions'],
    ['PATCH', '/promotions/1'],
    ['POST', '/builder-items'],
    ['GET', '/settings'],
    ['PUT', '/settings/accounts'],
  ] as const;

  it.each(protectedCalls)('refuses %s %s without signing in', async (method, path) => {
    const body = method === 'GET' ? undefined : {};
    expect((await send(`/api/admin${path}`, { method, body })).status).toBe(401);
  });

  it('refuses changes sent from another website', async () => {
    const admin = await signIn();
    const headers = { origin: 'https://attacker.test' };
    const response = await admin('/products', { method: 'POST', body: cake, headers });
    expect(response.status).toBe(403);
  });
});

describe('payment accounts', () => {
  const accounts = [{ method: 'Bank', accountTitle: 'Test Title', accountNumber: 'TEST-0001' }];

  it('needs the password again before they change', async () => {
    const admin = await signIn();
    const save = (proof: string) =>
      admin('/settings/accounts', { method: 'PUT', body: { accounts, proof } });
    expect((await save('b'.repeat(64))).status).toBe(403);
    expect((await save(correctProof)).status).toBe(200);
  });

  it('stay private until the admin shows them', async () => {
    const admin = await signIn();
    await admin('/settings/accounts', { method: 'PUT', body: { accounts, proof: correctProof } });
    expect(await readJson('/api/shop/payment-accounts')).toEqual([]);
    const settings = { shopName: 'Winz Delight', whatsappNumber: '', showPaymentAccounts: true };
    await admin('/settings', { method: 'PUT', body: settings });
    expect(await readJson('/api/shop/payment-accounts')).toEqual(accounts);
  });
});
