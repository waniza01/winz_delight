import type { ReactNode } from 'react';
import { classNames } from '@client/lib/class-names';

type Option<Value> = { value: Value; label: ReactNode };

type Props<Value> = {
  legend: ReactNode;
  options: readonly Option<Value>[];
  selected: readonly Value[];
  onPick: (value: Value) => void;
  legendClass?: string;
  className?: string;
  error?: string;
};

export const ChoiceChips = <Value extends string | number>({
  legend,
  options,
  selected,
  onPick,
  legendClass = 'text-[15px] font-medium pb-2',
  className = 'flex flex-wrap gap-2',
  error,
}: Props<Value>) => (
  <fieldset className="min-w-0">
    <legend className={legendClass}>{legend}</legend>
    <div className={className}>
      {options.map(({ value, label }) => {
        const isSelected = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onPick(value)}
            className={classNames(
              'flex min-h-11 items-center justify-center gap-2.5 rounded-full border-[1.5px] px-4 text-[15px] font-medium transition-colors',
              isSelected ? 'border-ink bg-ink text-white' : 'border-outline/70 hover:bg-blush',
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
    {error && (
      <p role="alert" className="mt-1.5 text-[15px] text-wine">
        {error}
      </p>
    )}
  </fieldset>
);

export const toOptions = <Value extends string>(values: readonly Value[]) =>
  values.map((value) => ({ value, label: value }));

export const toggle = <Value,>(values: readonly Value[], value: Value) =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
