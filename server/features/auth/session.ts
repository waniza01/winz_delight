import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { randomHex } from '@shared/hex';
import type { AppEnv } from '../../env';
import { sha256 } from '../../lib/crypto';
import { authRepository } from './repository';

const cookieName = 'session';
const lifetime = 604_800;
const cookieRules = {
  prefix: 'host',
  path: '/',
  secure: true,
  httpOnly: true,
  sameSite: 'Strict',
} as const;

export const startSession = async (context: Context<AppEnv>, adminId: number) => {
  const token = randomHex(32);
  await authRepository(context.env.database).saveSession(await sha256(token), adminId, lifetime);
  setCookie(context, cookieName, token, { ...cookieRules, maxAge: lifetime });
};

export const readSession = async (context: Context<AppEnv>) => {
  const token = getCookie(context, cookieName, 'host');
  if (!token) return null;
  const session = await authRepository(context.env.database).findSession(await sha256(token));
  return session?.adminId ?? null;
};

export const endSession = async (context: Context<AppEnv>) => {
  const token = getCookie(context, cookieName, 'host');
  if (token) await authRepository(context.env.database).removeSession(await sha256(token));
  deleteCookie(context, cookieName, cookieRules);
};
