import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import type { PriceMode } from '@shared/pricing';
import { productInput, type ProductFormValues, type ProductInput } from '@shared/schemas/product';
import { Button, TextButton } from '@client/components/button';
import { ChoiceChips } from '@client/components/choice-chips';
import { SelectField, TextAreaField, TextField } from '@client/components/field';
import { Switch } from '@client/components/switch';
import type { Category } from '@client/lib/queries';

const priceModeOptions: { value: PriceMode; label: string }[] = [
  { value: 'fixed', label: 'Fixed' },
  { value: 'starting_from', label: 'Starts from' },
  { value: 'ask_whatsapp', label: 'Ask us' },
];

const splitList = (text: string) =>
  text
    .split(',')
    .map((item) => item.trimStart())
    .filter((item, index, items) => item || index === items.length - 1);

const cleanList = (items: string[]) => items.map((item) => item.trim()).filter(Boolean);

const toAmount = (value: string) => (value === '' ? null : Number(value));

type Props = {
  values: ProductFormValues;
  categories: Category[];
  submitLabel: string;
  onSubmit: (input: ProductInput) => Promise<unknown>;
};

export const ProductForm = ({ values, categories, submitLabel, onSubmit }: Props) => {
  const { register, control, handleSubmit, formState } = useForm<
    ProductFormValues,
    unknown,
    ProductInput
  >({ defaultValues: values, resolver: zodResolver(productInput) });
  const sizes = useFieldArray({ control, name: 'sizes' });
  const priceMode = useWatch({ control, name: 'priceMode' });
  const { errors, isSubmitting } = formState;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((input) => onSubmit(input))}
      className="flex flex-col gap-5"
    >
      <TextField label="Name" error={errors.title?.message} {...register('title')} />
      <SelectField label="Category" error={errors.categoryId?.message} {...register('categoryId')}>
        {categories.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
      <Controller
        control={control}
        name="priceMode"
        render={({ field }) => (
          <ChoiceChips
            legend="Price"
            options={priceModeOptions}
            selected={[field.value]}
            onPick={field.onChange}
          />
        )}
      />
      {priceMode !== 'ask_whatsapp' && (
        <TextField
          label="Normal price in rupees"
          inputMode="numeric"
          error={errors.basePrice?.message}
          {...register('basePrice', { setValueAs: (value) => toAmount(String(value ?? '')) })}
        />
      )}
      <TextAreaField
        label="Description"
        error={errors.description?.message}
        {...register('description')}
      />
      <Controller
        control={control}
        name="flavours"
        render={({ field }) => (
          <TextField
            label="Flavours"
            hint="Put a comma between them. Leave empty if there are none."
            placeholder="Chocolate fudge, Vanilla, Red velvet"
            value={field.value.join(', ')}
            onChange={({ target }) => field.onChange(splitList(target.value))}
            onBlur={() => field.onChange(cleanList(field.value))}
            error={errors.flavours && 'Check the flavours'}
          />
        )}
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="pb-2 text-[15px] font-medium">Sizes with their own price</legend>
        {sizes.fields.map((size, index) => (
          <div key={size.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2.5">
            <TextField
              label="Size"
              error={errors.sizes?.[index]?.label?.message}
              {...register(`sizes.${index}.label`)}
            />
            <TextField
              label="Price"
              inputMode="numeric"
              error={errors.sizes?.[index]?.price?.message}
              {...register(`sizes.${index}.price`, { valueAsNumber: true })}
            />
            <TextButton onClick={() => sizes.remove(index)}>Remove</TextButton>
          </div>
        ))}
        <Button
          look="outline"
          size="small"
          className="self-start"
          onClick={() => sizes.append({ label: '', price: Number.NaN })}
        >
          Add a size
        </Button>
      </fieldset>
      {(
        [
          ['isCustomisable', 'Customer can customise it'],
          ['isVisible', 'Show in the shop'],
        ] as const
      ).map(([name, label]) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3 font-medium">
              {label}
              <Switch label={label} isOn={field.value} onChange={field.onChange} />
            </div>
          )}
        />
      ))}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving' : submitLabel}
      </Button>
    </form>
  );
};
