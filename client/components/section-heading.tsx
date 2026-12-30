import type { ReactNode } from 'react';

type Props = { title: string; children?: ReactNode; action?: ReactNode };

export const SectionHeading = ({ title, children, action }: Props) => (
  <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
    <div className="max-w-[40em] flex-[1_1_320px]">
      <h2 className="display-title text-[clamp(36px,4.4vw,56px)] leading-[1.05]">{title}</h2>
      {children && <p className="mt-2.5 max-w-[36em] text-muted">{children}</p>}
    </div>
    {action}
  </div>
);
