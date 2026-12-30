import { describeDiscount } from '@shared/pricing';
import { Button } from '@client/components/button';
import { ChoiceChips } from '@client/components/choice-chips';
import { SelectField, TextField } from '@client/components/field';
import type { ProductDetails } from '@client/lib/queries';
import { priceFor, type OrderChoices } from './order';

type Props = {
  product: ProductDetails;
  choices: OrderChoices;
  onChange: (changes: Partial<OrderChoices>) => void;
  onContinue: () => void;
};

export const DetailsStep = ({ product, choices, onChange, onContinue }: Props) => {
  const { title, description, sizes, flavours, isCustomisable, promotion } = product;
  const { current, original } = priceFor(product, choices.size);

  return (
    <div className="flex min-w-0 flex-col gap-5.5 md:flex-1">
      <div className="flex flex-col gap-2">
        <h1 className="display-title text-[clamp(42px,4.6vw,58px)] leading-none">{title}</h1>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-2xl font-medium">{current}</span>
          {original && <s className="text-faded">{original}</s>}
          {promotion && (
            <span className="text-(--price)">
              {[promotion.badgeText, describeDiscount(promotion)].filter(Boolean).join(', ')}
            </span>
          )}
        </p>
        <p className="whitespace-pre-line text-muted">{description}</p>
        {isCustomisable && (
          <p className="text-muted">
            Want something else? Send us a picture of any design on WhatsApp and we will make it.
          </p>
        )}
      </div>
      {sizes.length > 0 && (
        <ChoiceChips
          legend="Size"
          options={sizes.map(({ label }) => ({ value: label, label }))}
          selected={[choices.size]}
          onPick={(size) => onChange({ size })}
        />
      )}
      {flavours.length > 0 && (
        <SelectField
          label="Flavour"
          value={choices.flavour}
          onChange={({ target }) => onChange({ flavour: target.value })}
        >
          {flavours.map((flavour) => (
            <option key={flavour}>{flavour}</option>
          ))}
        </SelectField>
      )}
      <TextField
        label="Name or message to add"
        maxLength={80}
        value={choices.message}
        onChange={({ target }) => onChange({ message: target.value })}
      />
      <TextField
        label="Date you need it"
        type="date"
        value={choices.date}
        onChange={({ target }) => onChange({ date: target.value })}
      />
      <Button onClick={onContinue}>Continue to order</Button>
    </div>
  );
};
