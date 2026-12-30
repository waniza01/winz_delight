import type { Bindings } from '../../env';
import { keyedHash, sameText } from '../../lib/crypto';
import { fail, found } from '../../lib/errors';
import { authRepository } from './repository';

const maximumFailures = 5;

export const hashProof = (env: Pick<Bindings, 'passwordPepper'>, proof: string) =>
  keyedHash(env.passwordPepper, proof);

export const authService = (env: Bindings) => {
  const repository = authRepository(env.database);

  return {
    saltFor: async (username: string) => {
      const admin = await repository.findByUsername(username);
      const decoy = await keyedHash(env.loginHashSecret, `salt:${username.toLowerCase()}`);
      return admin?.passwordSalt ?? decoy.slice(0, 32);
    },

    saltForAdmin: async (adminId: number) =>
      found(await repository.findById(adminId), 'Account').passwordSalt,

    login: async (username: string, proof: string, address: string) => {
      const visitorHash = await keyedHash(env.loginHashSecret, `visitor:${address}`);
      if ((await repository.failedAttempts(visitorHash)) >= maximumFailures) {
        return fail(429, 'Too many wrong tries. Please wait 15 minutes.');
      }
      const admin = await repository.findByUsername(username);
      const succeeded = sameText(admin?.passwordHash ?? '', await hashProof(env, proof));
      await repository.recordAttempt(visitorHash, succeeded);
      if (!admin || !succeeded) return fail(401, 'The user name or password is wrong');
      return admin.id;
    },

    confirmPassword: async (adminId: number, proof: string) => {
      const admin = found(await repository.findById(adminId), 'Account');
      if (!sameText(admin.passwordHash, await hashProof(env, proof))) {
        fail(403, 'The password is wrong');
      }
    },
  };
};
