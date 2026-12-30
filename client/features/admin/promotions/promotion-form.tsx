import { zodResolver } from '@hookform/resolvers/zod';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { nowInSeconds, toDateInput } from '@shared/karachi-time';
import type { DiscountType } from '@shared/pricing';
import { promotionThemes, themeKeys } from '@shared/promotion-themes';
import {
  promotionInput,
  type PromotionFormValues,
  type PromotionInput,
  type PromotionScope,
} from '@shared/schemas/promotion';
import { Button } from '@client/components/button';
import { ChoiceChips, toggle } from '@client/components/choice-chips';
import { TextField } from '@client/components/field';
import { categoriesQuery, productsQuery } from '../admin-queries';
import { PromotionPreview } from './promotion-preview';

const themeOptions = themeKeys.map((value) => ({
  value,
  label: (
    <>
      <span
        aria-hidden="true"
        className="h-5.5 w-5 rounded-t-full rounded-b-xs"
        style={{ backgroundColor: promotionThemes[value].colours.swatch }}
      />
      {promotionThemes[value].label}
    </>
  ),
}));

const discountOptions: { value: DiscountType; label: string }[] = [
  { value: 'percent', label: 'Percent off' },
  { value: 'fixed', label: 'Rupees off' },
  { value: 'none', label: 'Design only' },
];

const scopeOptions: { value: PromotionScope; label: string }[] = [
  { value: 'shop', label: 'Whole shop' },
  { value: 'categories', label: 'Categories' },
  { value: 'products', label: 'Chosen products' },
];

const lengthOptions = [
  { value: 'open', label: 'Until I switch it off' },
  { value: 'dates', label: 'On these dates' },
];

const twoColumns = 'grid grid-cols-2 gap-2.5';

type Props = {
  values: PromotionFormValues;
  isEnabled: boolean;
  onSubmit: (input: PromotionInput) => Promise<unknown>;
};

export const PromotionForm = ({ values, isEnabled, onSubmit }: Props) => {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const { register, control, handleSubmit, setValue, formState } = useForm<
    PromotionFormValues,
    unknown,
    PromotionInput
  >({ defaultValues: values, resolver: zodResolver(promotionInput) });
  const { errors, isSubmitting } = formState;
  const current = useWatch({ control }) as PromotionFormValues;
  const hasDates = current.startsOn !== null || current.endsOn !== null;

  const setLength = (length: string) => {
    const day = length === 'dates' ? toDateInput(nowInSeconds()) : null;
    setValue('startsOn', day);
    setValue('endsOn', day);
  };

  const updateBannerPercent = ({ target }: { target: { value: string } }) => {
    if (current.discountType !== 'percent' || !target.value) return;
    setValue('bannerText', (current.bannerText ?? '').replace(/\d+%/, `${target.value}%`));
  };

  const setScope = (scope: PromotionScope) => {
    setValue('scope', scope);
    setValue('targetIds', []);
  };

  const targets =
    current.scope === 'categories'
      ? categories.map(({ id, name }) => ({ value: id, label: name }))
      : products.map(({ id, title }) => ({ value: id, label: title }));

  return (
    <div className="flex min-w-0 flex-col items-start gap-6 xl:flex-row">
      <form
        noValidate
        onSubmit={handleSubmit((input) => onSubmit(input))}
        className="flex w-full min-w-0 flex-col gap-4.5 rounded-xl bg-white p-5.5 xl:flex-[1.3]"
      >
        <TextField label="Name" error={errors.name?.message} {...register('name')} />
        <Controller
          control={control}
          name="themeKey"
          render={({ field }) => (
            <ChoiceChips
              legend="Card design"
              className={twoColumns}
              options={themeOptions}
              selected={[field.value]}
              onPick={(themeKey) => {
                field.onChange(themeKey);
                setValue('badgeText', promotionThemes[themeKey].badge);
              }}
            />
          )}
        />
        <Controller
          control={control}
          name="discountType"
          render={({ field }) => (
            <ChoiceChips
              legend="Discount"
              options={discountOptions}
              selected={[field.value]}
              onPick={field.onChange}
            />
          )}
        />
        {current.discountType !== 'none' && (
          <TextField
            label={current.discountType === 'percent' ? 'Percent' : 'Rupees'}
            type="number"
            inputMode="numeric"
            min={1}
            error={errors.discountValue?.message}
            {...register('discountValue', { valueAsNumber: true, onChange: updateBannerPercent })}
          />
        )}
        <ChoiceChips
          legend="How long"
          className={twoColumns}
          options={lengthOptions}
          selected={[hasDates ? 'dates' : 'open']}
          onPick={setLength}
        />
        {hasDates && (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Starts"
              type="date"
              error={errors.startsOn?.message}
              {...register('startsOn')}
            />
            <TextField
              label="Ends"
              type="date"
              error={errors.endsOn?.message}
              {...register('endsOn')}
            />
          </div>
        )}
        <ChoiceChips
          legend="Which products"
          options={scopeOptions}
          selected={[current.scope]}
          onPick={setScope}
        />
        {current.scope !== 'shop' && (
          <Controller
            control={control}
            name="targetIds"
            render={({ field }) => (
              <ChoiceChips
                legend="Choose them"
                options={targets}
                selected={field.value as number[]}
                onPick={(id) => field.onChange(toggle(field.value as number[], id))}
                error={errors.targetIds?.message}
              />
            )}
          />
        )}
        <TextField
          label="Words on the card"
          maxLength={24}
          error={errors.badgeText?.message}
          {...register('badgeText')}
        />
        <TextField
          label="Words on the top banner"
          hint="Leave empty for no banner."
          maxLength={120}
          error={errors.bannerText?.message}
          {...register('bannerText')}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving' : 'Save promotion'}
        </Button>
      </form>
      <PromotionPreview
        values={current}
        isEnabled={isEnabled}
        product={products.find(({ cover }) => cover) ?? products[0]}
      />
    </div>
  );
};
