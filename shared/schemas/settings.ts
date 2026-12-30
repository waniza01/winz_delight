import { z } from 'zod';
import { optionalText, requiredText } from './common';

export const settingsInput = z.object({
  shopName: requiredText('Shop name', 60),
  whatsappNumber: z
    .string()
    .transform((value) => value.replace(/\D/g, '').replace(/^0(?=3)/, '92'))
    .refine((value) => value === '' || /^\d{10,15}$/.test(value), {
      error: 'Use the full number, such as 923001234567',
    }),
  instagramName: optionalText(60),
  deliveryAreas: optionalText(200),
  showPaymentAccounts: z.boolean(),
});

export const paymentAccount = z.object({
  method: requiredText('Method', 40),
  accountTitle: requiredText('Account title', 80),
  accountNumber: requiredText('Account number', 40),
});

export const paymentAccountsInput = z.object({
  accounts: z.array(paymentAccount).max(8),
  proof: z.string().length(64),
});

export type Settings = z.output<typeof settingsInput>;
export type SettingsFormValues = z.input<typeof settingsInput>;
export type PaymentAccount = z.output<typeof paymentAccount>;
