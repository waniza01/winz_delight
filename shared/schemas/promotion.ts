import { z } from 'zod';
import { discountTypes } from '../pricing';
import { themeKeys } from '../promotion-themes';
import { identifier, optionalText, requiredText } from './common';

export const promotionScopes = ['shop', 'categories', 'products'] as const;

const day = z.iso.date('Choose a date').nullable();

export const promotionInput = z
  .object({
    name: requiredText('Name', 60),
    themeKey: z.enum(themeKeys),
    badgeText: optionalText(24),
    bannerText: optionalText(120),
    discountType: z.enum(discountTypes),
    discountValue: z.number().int().min(0).max(1_000_000),
    startsOn: day,
    endsOn: day,
    scope: z.enum(promotionScopes),
    targetIds: z.array(identifier).max(500),
  })
  .refine(({ discountType, discountValue }) => discountType === 'none' || discountValue > 0, {
    path: ['discountValue'],
    error: 'Enter the discount',
  })
  .refine(({ discountType, discountValue }) => discountType !== 'percent' || discountValue < 100, {
    path: ['discountValue'],
    error: 'Use a number below 100',
  })
  .refine(({ startsOn, endsOn }) => !startsOn || !endsOn || startsOn <= endsOn, {
    path: ['endsOn'],
    error: 'The end must be after the start',
  })
  .refine(({ scope, targetIds }) => scope === 'shop' || targetIds.length > 0, {
    path: ['targetIds'],
    error: 'Choose at least one',
  })
  .transform((input) => ({
    ...input,
    discountValue: input.discountType === 'none' ? 0 : input.discountValue,
    targetIds: input.scope === 'shop' ? [] : input.targetIds,
  }));

export const enabledInput = z.object({ isEnabled: z.boolean() });

export type PromotionInput = z.output<typeof promotionInput>;
export type PromotionFormValues = z.input<typeof promotionInput>;
export type PromotionScope = (typeof promotionScopes)[number];
