import type { ReactNode } from 'react';
import { classNames } from '@client/lib/class-names';

type Props = {
  children: ReactNode;
  accept: string;
  onPick: (files: File[]) => void;
  isMultiple?: boolean;
  className?: string;
};

export const FileButton = ({ children, accept, onPick, isMultiple = false, className }: Props) => (
  <label
    className={classNames(
      'grid min-h-11 cursor-pointer place-items-center rounded-md border-[1.5px] border-dashed border-berry bg-white p-3 text-center text-[15px] leading-tight font-medium text-berry focus-within:outline-2 focus-within:outline-berry',
      className,
    )}
  >
    {children}
    <input
      type="file"
      accept={accept}
      multiple={isMultiple}
      className="sr-only"
      onChange={({ target }) => {
        onPick([...(target.files ?? [])]);
        target.value = '';
      }}
    />
  </label>
);
