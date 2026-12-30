export const themeKeys = ['sale', 'eid', 'ramzan', 'anniversary'] as const;

export type ThemeKey = (typeof themeKeys)[number];
export type FrameShape = 'seal' | 'cusped-arch' | 'pointed-arch' | 'lace';

export type PromotionTheme = {
  label: string;
  badge: string;
  greeting: string;
  frame: FrameShape;
  colours: {
    surface: string;
    ink: string;
    line: string;
    greeting: string;
    price: string;
    swatch: string;
  };
};

export const promotionThemes: Record<ThemeKey, PromotionTheme> = {
  sale: {
    label: 'Simple tag',
    badge: 'Discount',
    greeting: 'خصوصی رعایت',
    frame: 'seal',
    colours: {
      surface: '#f1deda',
      ink: '#5a2433',
      line: '#9c4a5b',
      greeting: '#9c4a5b',
      price: '#9c4a5b',
      swatch: '#9c4a5b',
    },
  },
  eid: {
    label: 'Eid',
    badge: 'Eid offer',
    greeting: 'عید مبارک',
    frame: 'cusped-arch',
    colours: {
      surface: '#1f4b45',
      ink: '#f9f1e1',
      line: '#dcc189',
      greeting: '#e3c991',
      price: '#1f4b45',
      swatch: '#1f4b45',
    },
  },
  ramzan: {
    label: 'Ramzan',
    badge: 'Ramzan',
    greeting: 'رمضان مبارک',
    frame: 'pointed-arch',
    colours: {
      surface: '#232a4a',
      ink: '#f7f0e2',
      line: '#e3c58d',
      greeting: '#e3c58d',
      price: '#232a4a',
      swatch: '#232a4a',
    },
  },
  anniversary: {
    label: 'Anniversary',
    badge: 'One year',
    greeting: 'پہلی سالگرہ',
    frame: 'lace',
    colours: {
      surface: '#e6bfba',
      ink: '#5a2433',
      line: '#ffffff',
      greeting: '#8a3448',
      price: '#8a3448',
      swatch: '#e6bfba',
    },
  },
};
