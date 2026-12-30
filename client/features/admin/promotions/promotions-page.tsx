import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { formatDay } from '@shared/karachi-time';
import { describeDiscount } from '@shared/pricing';
import { promotionThemes } from '@shared/promotion-themes';
import type { PromotionFormValues, PromotionInput } from '@shared/schemas/promotion';
import { Button, TextButton } from '@client/components/button';
import { Switch } from '@client/components/switch';
import { api, request } from '@client/lib/api';
import { classNames } from '@client/lib/class-names';
import { notify } from '@client/lib/notifications';
import { promotionsQuery, useAction, type AdminPromotion } from '../admin-queries';
import { PageTitle } from '../page-title';
import { PromotionForm } from './promotion-form';

const statusWords = {
  off: 'Off, normal cards show',
  live: 'Live now',
  scheduled: 'On, waiting for its start date',
  ended: 'Ended, normal cards show',
} as const;

const newPromotion: PromotionFormValues = {
  name: 'New promotion',
  themeKey: 'sale',
  badgeText: promotionThemes.sale.badge,
  bannerText: '',
  discountType: 'percent',
  discountValue: 10,
  startsOn: null,
  endsOn: null,
  scope: 'shop',
  targetIds: [],
};

const shortDay = (date: string | null, fallback: string) =>
  date ? formatDay(date, { month: 'short' }) : fallback;

const describeLength = ({ startsOn, endsOn }: AdminPromotion) =>
  startsOn || endsOn
    ? `${shortDay(startsOn, 'now')} to ${shortDay(endsOn, 'no end')}`
    : 'no end date';

const promotionCall = (id: number) => ({ param: { id: String(id) } });

type RowProps = {
  promotion: AdminPromotion;
  isSelected: boolean;
  onSelect: () => void;
  onSwitch: (isEnabled: boolean) => void;
};

const PromotionRow = ({ promotion, isSelected, onSelect, onSwitch }: RowProps) => (
  <li
    className={classNames(
      'flex items-center gap-1.5 rounded-xl border-2 bg-white p-1.5',
      isSelected ? 'border-ink' : 'border-white',
    )}
  >
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left text-small leading-snug"
    >
      <span
        aria-hidden="true"
        className="h-12 w-3.5 flex-none rounded-full"
        style={{ backgroundColor: promotionThemes[promotion.themeKey].colours.swatch }}
      />
      <span className="min-w-0">
        <span className="block text-body font-medium">{promotion.name}</span>
        <span className="block">
          {[describeDiscount(promotion), describeLength(promotion)].filter(Boolean).join(', ')}
        </span>
        <span
          className={classNames(
            'block font-medium',
            promotion.status === 'live' ? 'text-leaf' : 'text-faded',
          )}
        >
          {statusWords[promotion.status]}
        </span>
      </span>
    </button>
    <Switch label={`Switch on ${promotion.name}`} isOn={promotion.isEnabled} onChange={onSwitch} />
  </li>
);

export const PromotionsPage = () => {
  const { data: promotions } = useSuspenseQuery(promotionsQuery);
  const [selectedId, setSelectedId] = useState(promotions[0]?.id);
  const selected = promotions.find(({ id }) => id === selectedId);

  const { mutate: setEnabled } = useAction(
    ({ id, isEnabled }: { id: number; isEnabled: boolean }) =>
      request(api.admin.promotions[':id'].$patch({ ...promotionCall(id), json: { isEnabled } })),
  );
  const { mutate: create } = useAction(
    () => request(api.admin.promotions.$post({ json: newPromotion })),
    ({ id }) => setSelectedId(id),
  );
  const { mutateAsync: save } = useAction(
    ({ id, json }: { id: number; json: PromotionInput }) =>
      request(api.admin.promotions[':id'].$put({ ...promotionCall(id), json })),
    () => notify('Saved'),
  );
  const { mutate: remove } = useAction(
    (id: number) => request(api.admin.promotions[':id'].$delete(promotionCall(id))),
    () => notify('Promotion deleted'),
  );

  return (
    <>
      <PageTitle title="Promotions">
        <Button onClick={() => create(undefined)}>New promotion</Button>
      </PageTitle>
      <p className="max-w-[48em] text-muted">
        The shop shows normal cards until you switch something on. If two offers cover the same
        product, the one you switched on last is used.
      </p>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <ul className="grid w-full auto-rows-fr gap-2.5 lg:w-[310px] lg:flex-none">
          {promotions.map((promotion) => (
            <PromotionRow
              key={promotion.id}
              promotion={promotion}
              isSelected={promotion.id === selected?.id}
              onSelect={() => setSelectedId(promotion.id)}
              onSwitch={(isEnabled) => {
                setSelectedId(promotion.id);
                setEnabled({ id: promotion.id, isEnabled });
              }}
            />
          ))}
        </ul>
        {selected && (
          <div className="w-full min-w-0 flex-1">
            <PromotionForm
              key={selected.id}
              values={selected}
              isEnabled={selected.isEnabled}
              onSubmit={(json) => save({ id: selected.id, json }).catch(() => undefined)}
            />
            <TextButton className="mt-3" onClick={() => remove(selected.id)}>
              Delete this promotion
            </TextButton>
          </div>
        )}
      </div>
    </>
  );
};
