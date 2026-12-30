import { Hono } from 'hono';
import { loginRequest, saltRequest } from '@shared/schemas/auth';
import type { AppEnv } from '../../env';
import { validate } from '../../lib/validate';
import { requireAdmin } from '../../middleware/require-admin';
import { authService } from './service';
import { endSession, startSession } from './session';

export const authRoutes = new Hono<AppEnv>()
  .post('/salt', validate('json', saltRequest), async (context) => {
    const { username } = context.req.valid('json');
    return context.json({ salt: await authService(context.env).saltFor(username) });
  })
  .post('/login', validate('json', loginRequest), async (context) => {
    const { username, proof } = context.req.valid('json');
    const address = context.req.header('cf-connecting-ip') ?? 'local';
    await startSession(context, await authService(context.env).login(username, proof, address));
    return context.json({ signedIn: true });
  })
  .post('/logout', async (context) => {
    await endSession(context);
    return context.json({ signedIn: false });
  })
  .get('/session', requireAdmin, async (context) =>
    context.json({ salt: await authService(context.env).saltForAdmin(context.get('adminId')) }),
  );
