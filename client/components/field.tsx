import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '@client/lib/class-names';

type Shared = { label: ReactNode; hint?: string; error?: string };

const FieldShell = ({ label, hint, error, children }: Shared & { children: ReactNode }) => (
  <label className="flex min-w-0 flex-col gap-1.5">
    <span className="text-[15px] font-medium">{label}</span>
    {children}
    {hint && !error && <span className="text-[15px] text-muted">{hint}</span>}
    {error && (
      <span role="alert" className="text-[15px] text-wine">
        {error}
      </span>
    )}
  </label>
);

export const TextField = ({
  label,
  hint,
  error,
  className,
  ...props
}: ComponentProps<'input'> & Shared) => (
  <FieldShell {...{ label, hint, error }}>
    <input
      type="text"
      autoComplete="off"
      aria-invalid={Boolean(error)}
      className={classNames('field-control', className)}
      {...props}
    />
  </FieldShell>
);

export const SelectField = ({
  label,
  hint,
  error,
  ...props
}: ComponentProps<'select'> & Shared) => (
  <FieldShell {...{ label, hint, error }}>
    <select className="field-control" aria-invalid={Boolean(error)} {...props} />
  </FieldShell>
);

export const TextAreaField = ({
  label,
  hint,
  error,
  ...props
}: ComponentProps<'textarea'> & Shared) => (
  <FieldShell {...{ label, hint, error }}>
    <textarea
      rows={3}
      className="field-control py-3 leading-snug"
      aria-invalid={Boolean(error)}
      {...props}
    />
  </FieldShell>
);
