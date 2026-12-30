import { applyD1Migrations, reset } from 'cloudflare:test';
import { beforeEach } from 'vitest';
import { testEnv } from './support/environment';

beforeEach(async () => {
  await reset();
  await applyD1Migrations(testEnv.database, testEnv.migrations);
});
