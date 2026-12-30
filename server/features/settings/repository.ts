import type { D1Database } from '@cloudflare/workers-types';
import type { PaymentAccount, Settings } from '@shared/schemas/settings';
import { queryAll } from '../../lib/database';

type SettingKey = 'shop' | 'videosHidden';

const defaultSettings: Settings = {
  shopName: 'Winz Delight',
  whatsappNumber: '',
  instagramName: '',
  deliveryAreas: '',
  showPaymentAccounts: false,
};

export const settingsRepository = (database: D1Database) => {
  const read = async (key: SettingKey) => {
    const row = await database
      .prepare('SELECT setting_value AS value FROM site_settings WHERE setting_key = ?')
      .bind(key)
      .first<{ value: string }>();
    return row ? (JSON.parse(row.value) as unknown) : null;
  };

  const write = (key: SettingKey, value: unknown) =>
    database
      .prepare(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?1, ?2) ON CONFLICT (setting_key) DO UPDATE SET setting_value = ?2, updated_at = unixepoch()',
      )
      .bind(key, JSON.stringify(value))
      .run();

  return {
    readShop: async (): Promise<Settings> => ({
      ...defaultSettings,
      ...((await read('shop')) as Partial<Settings> | null),
    }),

    saveShop: (settings: Settings) => write('shop', settings),

    areVideosHidden: async () => (await read('videosHidden')) === true,

    hideVideos: (isHidden: boolean) => write('videosHidden', isHidden),

    listAccounts: () =>
      queryAll<PaymentAccount>(
        database.prepare(
          'SELECT method, account_title, account_number FROM payment_accounts ORDER BY sort_order',
        ),
      ),

    replaceAccounts: (accounts: PaymentAccount[]) =>
      database.batch([
        database.prepare('DELETE FROM payment_accounts'),
        ...accounts.map(({ method, accountTitle, accountNumber }, index) =>
          database
            .prepare(
              'INSERT INTO payment_accounts (method, account_title, account_number, sort_order) VALUES (?, ?, ?, ?)',
            )
            .bind(method, accountTitle, accountNumber, index),
        ),
      ]),
  };
};
