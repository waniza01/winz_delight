import { describe, expect, it } from 'vitest';
import { endOfDay, lastDayBefore, startOfDay, toDateInput } from '@shared/karachi-time';
import { describePrice, discountedPrice } from '@shared/pricing';
import { settingsInput } from '@shared/schemas/settings';
import { composeMessage } from '@shared/whatsapp';

describe('prices', () => {
  it('keeps the normal price without a discount', () => {
    expect(discountedPrice(5000, null)).toBe(5000);
    expect(describePrice({ priceMode: 'fixed', basePrice: 5000 }, null)).toEqual({
      current: 'Rs 5,000',
      original: null,
    });
  });

  it('takes off a percentage or a fixed amount', () => {
    expect(discountedPrice(4500, { discountType: 'percent', discountValue: 15 })).toBe(3825);
    expect(discountedPrice(4500, { discountType: 'fixed', discountValue: 500 })).toBe(4000);
  });

  it('never makes an item free', () => {
    expect(discountedPrice(300, { discountType: 'fixed', discountValue: 300 })).toBe(300);
  });

  it('never shows a number for ask-for-price items', () => {
    const price = describePrice(
      { priceMode: 'ask_whatsapp', basePrice: 9000 },
      { discountType: 'percent', discountValue: 10 },
    );
    expect(price).toEqual({ current: 'Ask for price', original: null });
  });
});

describe('Karachi dates', () => {
  it('starts and ends the day at midnight in Pakistan', () => {
    expect(startOfDay('2027-03-01')).toBe(Date.parse('2027-02-28T19:00:00Z') / 1000);
    expect(endOfDay('2027-03-12')).toBe(Date.parse('2027-03-12T19:00:00Z') / 1000);
  });

  it('shows the same dates back', () => {
    expect(toDateInput(startOfDay('2027-03-01'))).toBe('2027-03-01');
    expect(lastDayBefore(endOfDay('2027-03-12'))).toBe('2027-03-12');
  });
});

describe('WhatsApp', () => {
  it('leaves out empty lines', () => {
    expect(
      composeMessage('Salam!', [
        ['Size', '2 pound'],
        ['Name', ''],
      ]),
    ).toBe('Salam!\nSize: 2 pound');
  });

  it('turns a local number into an international one', () => {
    const settings = {
      shopName: 'Winz Delight',
      whatsappNumber: '0300 1234567',
      showPaymentAccounts: false,
    };
    expect(settingsInput.parse(settings).whatsappNumber).toBe('923001234567');
  });
});
