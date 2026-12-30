import type { D1Database } from '@cloudflare/workers-types';
import { queryFirst } from '../../lib/database';

type Admin = {
  id: number;
  passwordSalt: string;
  passwordHash: string;
};

const attemptWindow = 900;

export const authRepository = (database: D1Database) => ({
  findByUsername: (username: string) =>
    queryFirst<Admin>(
      database
        .prepare(
          'SELECT id, password_salt, password_hash FROM admin_users WHERE username = ? AND is_active = 1',
        )
        .bind(username),
    ),

  findById: (id: number) =>
    queryFirst<Admin>(
      database
        .prepare(
          'SELECT id, password_salt, password_hash FROM admin_users WHERE id = ? AND is_active = 1',
        )
        .bind(id),
    ),

  failedAttempts: async (visitorHash: string) => {
    const row = await database
      .prepare(
        'SELECT count(*) AS total FROM login_attempts WHERE visitor_hash = ? AND succeeded = 0 AND attempted_at > unixepoch() - ?',
      )
      .bind(visitorHash, attemptWindow)
      .first<{ total: number }>();
    return row?.total ?? 0;
  },

  recordAttempt: (visitorHash: string, succeeded: boolean) =>
    database
      .prepare('INSERT INTO login_attempts (visitor_hash, succeeded) VALUES (?, ?)')
      .bind(visitorHash, Number(succeeded))
      .run(),

  saveSession: (tokenHash: string, adminId: number, lifetime: number) =>
    database
      .prepare(
        'INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, unixepoch() + ?)',
      )
      .bind(tokenHash, adminId, lifetime)
      .run(),

  findSession: (tokenHash: string) =>
    database
      .prepare(
        'SELECT s.admin_id AS adminId FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id WHERE s.token_hash = ? AND s.expires_at > unixepoch() AND u.is_active = 1',
      )
      .bind(tokenHash)
      .first<{ adminId: number }>(),

  removeSession: (tokenHash: string) =>
    database.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(tokenHash).run(),

  removeExpired: () =>
    database.batch([
      database.prepare('DELETE FROM admin_sessions WHERE expires_at <= unixepoch()'),
      database.prepare('DELETE FROM login_attempts WHERE attempted_at < unixepoch() - 2592000'),
    ]),
});
