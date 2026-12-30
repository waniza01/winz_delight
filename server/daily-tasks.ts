import { mediaRules } from '@shared/media-rules';
import type { Bindings } from './env';
import { authRepository } from './features/auth/repository';
import { mediaService } from './features/media/service';
import { videoStore } from './features/media/video-store';
import { settingsRepository } from './features/settings/repository';

const checkVideoAllowance = async (env: Bindings) => {
  if (!env.cloudinaryApiSecret) return;
  const used = await videoStore(env).readCreditsUsed();
  await settingsRepository(env.database).hideVideos(used >= mediaRules.videoCreditLimit);
};

export const runDailyTasks = async (env: Bindings) => {
  const outcomes = await Promise.allSettled([
    mediaService(env).cleanUp(),
    authRepository(env.database).removeExpired(),
    checkVideoAllowance(env),
  ]);
  outcomes.forEach((outcome) => {
    if (outcome.status === 'rejected') console.error(outcome.reason);
  });
};
