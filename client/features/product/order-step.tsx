import { TextField } from '@client/components/field';
import { MessagePreview } from '@client/components/message-preview';
import { Photo } from '@client/components/photo';
import type { ProductDetails } from '@client/lib/queries';
import { orderMessage, priceFor, type OrderChoices } from './order';
import { PaymentAccounts } from './payment-accounts';

type Props = {
  product: ProductDetails;
  choices: OrderChoices;
  onChange: (changes: Partial<OrderChoices>) => void;
  whatsappNumber: string;
};

export const OrderStep = ({ product, choices, onChange, whatsappNumber }: Props) => (
  <div className="flex flex-col gap-10 md:flex-row md:gap-16">
    <div className="flex min-w-0 flex-col gap-5 md:flex-1">
      <h1 className="display-title text-[44px] leading-none">Send your order</h1>
      <div className="flex items-center gap-4">
        <Photo
          media={product.cover}
          alt={product.title}
          sizes="88px"
          className="h-[110px] w-22 flex-none rounded-photo"
        />
        <p className="min-w-0 leading-snug">
          <span className="block font-medium">{product.title}</span>
          <span className="block text-muted">
            {[choices.size, choices.flavour].filter(Boolean).join(', ')}
          </span>
          <span className="block font-medium">{priceFor(product, choices.size).current}</span>
        </p>
      </div>
      <TextField
        label="Your name"
        value={choices.name}
        onChange={({ target }) => onChange({ name: target.value })}
      />
      <TextField
        label="Delivery area"
        value={choices.area}
        onChange={({ target }) => onChange({ area: target.value })}
      />
      <MessagePreview number={whatsappNumber} message={orderMessage(product, choices)} />
    </div>
    <PaymentAccounts />
  </div>
);
