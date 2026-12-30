import type { D1Database } from '@cloudflare/workers-types';
import {
  endOfDay,
  lastDayBefore,
  nowInSeconds,
  startOfDay,
  toDateInput,
} from '@shared/karachi-time';
import type { PromotionInput } from '@shared/schemas/promotion';
import { promotionRepository, type PromotionRecord, type PromotionRow } from './repository';

export type PromotionStatus = 'off' | 'live' | 'scheduled' | 'ended';

const statusOf = ({ isEnabled, startsAt, endsAt }: PromotionRow): PromotionStatus => {
  const now = nowInSeconds();
  if (!isEnabled) return 'off';
  if (endsAt !== null && endsAt <= now) return 'ended';
  if (startsAt !== null && startsAt > now) return 'scheduled';
  return 'live';
};

const toRecord = ({
  startsOn,
  endsOn,
  targetIds: _,
  ...input
}: PromotionInput): PromotionRecord => ({
  ...input,
  startsAt: startsOn ? startOfDay(startsOn) : null,
  endsAt: endsOn ? endOfDay(endsOn) : null,
});

export const promotionService = (database: D1Database) => {
  const repository = promotionRepository(database);

  return {
    list: async () => {
      const [promotions, targets] = await Promise.all([
        repository.list(),
        repository.listTargets(),
      ]);
      return promotions.map(({ startsAt, endsAt, ...promotion }) => ({
        ...promotion,
        status: statusOf({ ...promotion, startsAt, endsAt }),
        startsOn: startsAt === null ? null : toDateInput(startsAt),
        endsOn: endsAt === null ? null : lastDayBefore(endsAt),
        targetIds: targets
          .filter(({ promotionId }) => promotionId === promotion.id)
          .map(({ targetId }) => targetId),
      }));
    },

    create: async (input: PromotionInput) => {
      const id = await repository.create(toRecord(input));
      await repository.replaceTargets(id, input.targetIds);
      return id;
    },

    update: async (id: number, input: PromotionInput) => {
      await repository.update(id, toRecord(input));
      await repository.replaceTargets(id, input.targetIds);
    },
  };
};
