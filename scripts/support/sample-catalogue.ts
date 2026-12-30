import type { ProductInput } from '@shared/schemas/product';

type Sample = Pick<ProductInput, 'title' | 'description' | 'priceMode' | 'basePrice'> & {
  category: 'cakes' | 'bouquets' | 'baskets';
  photos: string[];
};

const sample = (
  category: Sample['category'],
  title: string,
  description: string,
  priceMode: Sample['priceMode'],
  basePrice: number | null,
  ...photos: string[]
): Sample => ({ category, title, description, priceMode, basePrice, photos });

export const sampleProducts = [
  sample(
    'cakes',
    'Macaron drip cake',
    'Striped cream icing with a white chocolate drip and macarons on top.',
    'starting_from',
    4500,
    'macaron-cake',
  ),
  sample(
    'cakes',
    'Pearl and carnation cake',
    'Soft cream icing with sugar pearls and fresh carnations.',
    'starting_from',
    5000,
    'cake',
    'cake-piping',
  ),
  sample(
    'cakes',
    'Blush cupcakes, box of 6',
    'Vanilla cupcakes with pink icing and a strawberry on each one.',
    'fixed',
    2200,
    'blush-cupcakes',
    'single-cupcake',
  ),
  sample(
    'cakes',
    'Pink party cake',
    'Sprinkle cake with pink drip icing and an ice cream cone.',
    'starting_from',
    4200,
    'drip-cake',
  ),
  sample(
    'cakes',
    'Buttercream flower cake',
    'Hand-piped buttercream flowers in the colours you choose.',
    'starting_from',
    5500,
    'cake-buttercream',
  ),
  sample(
    'cakes',
    'Two-tier wedding cake',
    'Textured icing with flowers around both tiers.',
    'ask_whatsapp',
    null,
    'cake-wedding',
  ),
  sample(
    'cakes',
    'Custom cupcakes, box of 4',
    'Four cupcakes, each with its own design.',
    'fixed',
    1600,
    'cupcakes',
  ),
  sample(
    'cakes',
    'Lilac sweet-treat cake',
    'Covered in chocolates, macarons and sweets.',
    'starting_from',
    6500,
    'lilac-cake',
  ),
  sample(
    'bouquets',
    'Wine ribbon bouquet',
    'Roses and eucalyptus in cream paper with a wine ribbon.',
    'starting_from',
    3800,
    'bouquet-ribbon',
  ),
  sample(
    'bouquets',
    'Chocolate bouquet',
    'Chocolate bars and silk flowers in a white bag with a bow.',
    'fixed',
    2800,
    'chocolate-bouquet',
  ),
  sample(
    'bouquets',
    'Peony and rose bouquet',
    'A full bouquet of peonies, roses and carnations.',
    'starting_from',
    4500,
    'hero-flowers',
    'bouquet',
  ),
  sample(
    'bouquets',
    'Blush bouquet',
    'Soft pink and cream flowers wrapped in blush paper.',
    'starting_from',
    3200,
    'bouquet-hand',
    'bouquet',
  ),
  sample(
    'baskets',
    'Eid basket',
    'Sweets, chocolates and small gifts, wrapped in net with a gold ribbon.',
    'starting_from',
    6500,
    'wrapped-basket',
    'eid-crop',
  ),
  sample(
    'baskets',
    'Chocolate basket',
    'A woven basket filled with their favourite chocolates.',
    'starting_from',
    4000,
    'chocolate-basket-crop',
  ),
  sample(
    'baskets',
    'Wedding keepsake basket',
    'A notebook, candle and dried flowers tied with satin ribbon.',
    'starting_from',
    8500,
    'wedding-basket',
  ),
  sample(
    'baskets',
    'Watch in a flower box',
    'The watch you choose, set among fresh flowers.',
    'ask_whatsapp',
    null,
    'watch-flowers',
    'jewellery',
  ),
  sample(
    'baskets',
    'Rose basket',
    'Pink and red roses in a woven basket.',
    'starting_from',
    5500,
    'rose-basket',
    'peony-basket',
  ),
];

export const sampleBuilderItems = [
  { name: 'Fresh flowers', photo: 'hero-flowers' },
  { name: 'Chocolates', photo: 'chocolate-box' },
  { name: 'Cupcakes', photo: 'single-cupcake' },
  { name: 'Sweets and biscuits', photo: 'eid-crop' },
  { name: 'Watch', photo: 'watch-flowers' },
  { name: 'Jewellery', photo: 'jewellery' },
  { name: 'Dates', photo: 'ramzan-dates' },
  { name: 'Candle and notebook', photo: 'wedding-basket' },
];

export const cakeOptions = {
  flavours: ['Chocolate fudge', 'Vanilla', 'Red velvet'],
  sizesFrom: (price: number) => [
    { label: '2 pound', price },
    { label: '4 pound', price: price * 2 - 1000 },
    { label: '6 pound', price: price * 3 - 2000 },
  ],
};
