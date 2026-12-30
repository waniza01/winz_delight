import { zodResolver } from '@hookform/resolvers/zod';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { stretchPassword } from '@shared/password-stretch';
import {
  paymentAccount,
  settingsInput,
  type Settings,
  type SettingsFormValues,
} from '@shared/schemas/settings';
import { Button, TextButton } from '@client/components/button';
import { TextField } from '@client/components/field';
import { Switch } from '@client/components/switch';
import { api, request } from '@client/lib/api';
import { notify } from '@client/lib/notifications';
import { sessionQuery, settingsQuery, useAction } from '../admin-queries';
import { PageTitle } from '../page-title';

const panelClass = 'flex min-w-0 flex-col gap-4 rounded-xl bg-white p-6';
const panelTitle = 'display-title text-[30px] leading-tight font-semibold';
const showSaved = () => notify('Saved');

const accountsForm = z.object({
  accounts: z.array(paymentAccount).max(8),
  password: z.string().min(1, 'Enter your password to change accounts'),
});

type AccountsForm = z.output<typeof accountsForm>;

const ShopPanel = ({ settings }: { settings: Settings }) => {
  const { register, control, handleSubmit, formState } = useForm<
    SettingsFormValues,
    unknown,
    Settings
  >({
    defaultValues: settings,
    resolver: zodResolver(settingsInput),
  });
  const { mutateAsync: save } = useAction(
    (json: Settings) => request(api.admin.settings.$put({ json })),
    showSaved,
  );
  const { errors, isSubmitting } = formState;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((input) => save(input).catch(() => undefined))}
      className={panelClass}
    >
      <h2 className={panelTitle}>Shop and contact</h2>
      <TextField label="Shop name" error={errors.shopName?.message} {...register('shopName')} />
      <TextField
        label="WhatsApp number for orders"
        type="tel"
        inputMode="tel"
        hint="For example 0300 1234567. We add the country code."
        error={errors.whatsappNumber?.message}
        {...register('whatsappNumber')}
      />
      <TextField
        label="Instagram name"
        error={errors.instagramName?.message}
        {...register('instagramName')}
      />
      <TextField
        label="Delivery areas"
        error={errors.deliveryAreas?.message}
        {...register('deliveryAreas')}
      />
      <Controller
        control={control}
        name="showPaymentAccounts"
        render={({ field }) => (
          <div className="flex items-center justify-between gap-3">
            <p className="leading-snug">
              <span className="block font-medium">Show payment accounts on the order page</span>
              <span className="block text-[15px] text-muted">
                When off, you send them yourself on WhatsApp. This is safer.
              </span>
            </p>
            <Switch
              label="Show payment accounts on the order page"
              isOn={field.value}
              onChange={field.onChange}
            />
          </div>
        )}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving' : 'Save settings'}
      </Button>
    </form>
  );
};

const AccountsPanel = ({ accounts }: Pick<AccountsForm, 'accounts'>) => {
  const { data: session } = useSuspenseQuery(sessionQuery);
  const { register, control, handleSubmit, resetField, formState } = useForm<AccountsForm>({
    defaultValues: { accounts, password: '' },
    resolver: zodResolver(accountsForm),
  });
  const rows = useFieldArray({ control, name: 'accounts' });
  const { mutateAsync: save } = useAction(
    async ({ password, accounts: changed }: AccountsForm) =>
      request(
        api.admin.settings.accounts.$put({
          json: { accounts: changed, proof: await stretchPassword(password, session.salt) },
        }),
      ),
    () => {
      resetField('password');
      showSaved();
    },
  );
  const { errors, isSubmitting } = formState;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((input) => save(input).catch(() => undefined))}
      className={panelClass}
    >
      <h2 className={panelTitle}>Payment accounts</h2>
      {rows.fields.map((row, index) => (
        <fieldset key={row.id} className="flex flex-col gap-2.5 border-t border-rose pt-3.5">
          <div className="grid gap-2.5 sm:grid-cols-3">
            {(
              [
                ['method', 'Bank or app'],
                ['accountTitle', 'Account title'],
                ['accountNumber', 'Account number'],
              ] as const
            ).map(([name, label]) => (
              <TextField
                key={name}
                label={label}
                error={errors.accounts?.[index]?.[name]?.message}
                {...register(`accounts.${index}.${name}`)}
              />
            ))}
          </div>
          <TextButton className="self-start" onClick={() => rows.remove(index)}>
            Remove this account
          </TextButton>
        </fieldset>
      ))}
      <Button
        look="outline"
        size="small"
        className="self-start"
        onClick={() => rows.append({ method: '', accountTitle: '', accountNumber: '' })}
      >
        Add an account
      </Button>
      <TextField
        label="Your password"
        type="password"
        autoComplete="current-password"
        hint="Needed every time, so nobody else can change where customers pay."
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving' : 'Save accounts'}
      </Button>
    </form>
  );
};

export const SettingsPage = () => {
  const { settings, accounts } = useSuspenseQuery(settingsQuery).data;
  return (
    <>
      <PageTitle title="Settings" />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.2fr]">
        <ShopPanel settings={settings} />
        <AccountsPanel accounts={accounts} />
      </div>
    </>
  );
};
