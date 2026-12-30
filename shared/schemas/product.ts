import { z } from 'zod';
import { priceModes } from '../pricing';
import { identifier, optionalText, requiredText, rupees } from './common';

export const productInput = z
  .object({
    title: requiredText('Name', 80),
    categoryId: identifier,
    description: optionalText(1000),
    priceMode: z.enum(priceModes),
    basePrice: rupees.nullable(),
    flavours: z.array(requiredText('Flavour', 40)).max(20),
    sizes: z.array(z.object({ label: requiredText('Size', 40), price: rupees })).max(12),
    isCustomisable: z.boolean(),
    isVisible: z.boolean(),
  })
  .refine(({ priceMode, basePrice }) => priceMode === 'ask_whatsapp' || basePrice !== null, {
    path: ['basePrice'],
    error: 'Enter a price, or choose "Ask us"',
  });

export const visibilityInput = z.object({ isVisible: z.boolean() });

export const categoryInput = z.object({
  name: requiredText('Category', 40),
  summary: optionalText(200),
});

export type ProductInput = z.output<typeof productInput>;
export type ProductFormValues = z.input<typeof productInput>;
export type CategoryInput = z.output<typeof categoryInput>;
