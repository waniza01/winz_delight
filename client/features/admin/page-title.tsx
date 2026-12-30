import type { ReactNode } from 'react';

export const PageTitle = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
    <h1 className="mr-auto title-screen">{title}</h1>
    {children}
  </div>
);
