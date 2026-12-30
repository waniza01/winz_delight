import { hashProof } from '@server/features/auth/service';
import { randomHex } from '@shared/hex';
import { passwordScheme, stretchPassword } from '@shared/password-stretch';

type Account = { username: string; password: string; pepper: string };

const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;

export const adminStatement = async ({ username, password, pepper }: Account) => {
  const salt = randomHex(16);
  const proof = await stretchPassword(password, salt);
  const hash = await hashProof({ passwordPepper: pepper }, proof);
  const values = [username, passwordScheme, salt, hash].map(quote).join(', ');
  return `INSERT INTO admin_users (username, password_scheme, password_salt, password_hash) VALUES (${values}) ON CONFLICT (username) DO UPDATE SET password_scheme = excluded.password_scheme, password_salt = excluded.password_salt, password_hash = excluded.password_hash; DELETE FROM admin_sessions;`;
};
