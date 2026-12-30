import { createInterface } from 'node:readline/promises';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { adminStatement } from './support/admin-statement';

const isRemote = process.argv.includes('--remote');
const minimumLength = 12;

const ask = async (question: string) => {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await prompt.question(question)).trim();
  prompt.close();
  return answer;
};

const username = await ask('User name: ');
const password = await ask(`Password (at least ${minimumLength} characters): `);
const pepper = process.env.passwordPepper ?? (await ask('The passwordPepper secret: '));

if (!/^[\w.-]{3,60}$/.test(username) || password.length < minimumLength || !pepper) {
  throw new Error('Check the user name and password, then try again');
}

const folder = mkdtempSync(join(tmpdir(), 'winz-'));
const file = join(folder, 'admin.sql');

try {
  writeFileSync(file, await adminStatement({ username, password, pepper }), { mode: 0o600 });
  execFileSync(
    process.execPath,
    [
      'node_modules/wrangler/bin/wrangler.js',
      'd1',
      'execute',
      'winz-delight',
      isRemote ? '--remote' : '--local',
      '--yes',
      `--file=${file}`,
    ],
    { stdio: 'inherit' },
  );
  console.log(`${username} can now sign in`);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
