import { Hono } from 'hono';
import { paymentAccountsInput, settingsInput } from '@shared/schemas/settings';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { authService } from '../auth/service';
import { settingsRepository } from './repository';

export const settingsRoutes = new Hono<AppEnv>()
  .get('/', async (context) => {
    const repository = settingsRepository(context.env.database);
    const [settings, accounts] = await Promise.all([
      repository.readShop(),
      repository.listAccounts(),
    ]);
    return context.json({ settings, accounts });
  })
  .put('/', validate('json', settingsInput), async (context) => {
    await settingsRepository(context.env.database).saveShop(context.req.valid('json'));
    return context.json({ saved: true });
  })
  .put('/accounts', validate('json', paymentAccountsInput), async (context) => {
    const { accounts, proof } = context.req.valid('json');
    await authService(context.env).confirmPassword(context.get('adminId'), proof);
    await settingsRepository(context.env.database).replaceAccounts(accounts);
    return context.json({ saved: true });
  });
