import type { ExecutionContext } from '@cloudflare/workers-types';
import { app } from './app';
import { runDailyTasks } from './daily-tasks';
import type { Bindings } from './env';

export default {
  fetch: app.fetch,
  scheduled: (_event: unknown, env: Bindings, context: ExecutionContext) => {
    context.waitUntil(runDailyTasks(env));
  },
};
