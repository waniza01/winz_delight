export const builderKinds = ['Basket', 'Bouquet', 'Gift box'] as const;

export const builderBudgets = ['Rs 3,000', 'Rs 5,000', 'Rs 8,000', 'Rs 12,000 or more'] as const;

export const builderColours = [
  { name: 'Pink', swatch: '#e9a9b4' },
  { name: 'White', swatch: '#ffffff' },
  { name: 'Red', swatch: '#a9243a' },
  { name: 'Gold', swatch: '#d8b56a' },
  { name: 'Lilac', swatch: '#bba6d6' },
  { name: 'Green', swatch: '#5e8b6f' },
] as const;

export const occasions = [
  'Birthday',
  'Eid',
  'Wedding',
  'Anniversary',
  'New baby',
  'Just because',
] as const;
