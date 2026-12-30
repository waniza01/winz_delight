import { z } from 'zod';

export const requiredText = (label: string, maximum: number) =>
  z.string().trim().min(1, `${label} is needed`).max(maximum, `${label} is too long`);

export const optionalText = (maximum: number) =>
  z.string().trim().max(maximum, 'This is too long').default('');

export const rupees = z
  .number({ error: 'Enter an amount in rupees' })
  .int('Use whole rupees')
  .min(1, 'Enter an amount in rupees')
  .max(10_000_000, 'This amount is too big');

export const identifier = z.coerce.number().int().positive();

export const idParam = z.object({ id: identifier });
