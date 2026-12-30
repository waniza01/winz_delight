import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig(async () => ({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      miniflare: {
        bindings: {
          migrations: await readD1Migrations('./migrations'),
          passwordPepper: 'test-pepper',
          loginHashSecret: 'test-login-secret',
          cloudinaryCloudName: '',
          cloudinaryApiKey: '',
          cloudinaryApiSecret: '',
        },
      },
    }),
  ],
  resolve: { tsconfigPaths: true },
  test: { setupFiles: ['./tests/setup.ts'], include: ['tests/**/*.test.ts'] },
}));
