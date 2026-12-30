import type { CSSProperties, ReactNode } from 'react';
import { promotionThemes, type ThemeKey } from '@shared/promotion-themes';
import { classNames } from '@client/lib/class-names';
import { windowShapes, type WindowShape } from './shapes';

export const themeStyle = (themeKey: ThemeKey) => {
  const { surface, ink, line, greeting, price } = promotionThemes[themeKey].colours;
  return {
    '--surface': surface,
    '--ink': ink,
    '--line': line,
    '--greeting': greeting,
    '--price': price,
  } as CSSProperties;
};

type Props = {
  shape: WindowShape;
  height: number;
  className?: string;
  children?: ReactNode;
};

export const WindowFrame = ({ shape, height, className, children }: Props) => {
  const outline = windowShapes[shape];
  return (
    <svg
      viewBox={`0 0 320 ${height}`}
      aria-hidden="true"
      className={classNames('absolute inset-0 size-full', className)}
    >
      <path d={`M0 0H320V${height}H0Z${outline}`} fill="var(--surface)" fillRule="evenodd" />
      <path d={outline} fill="none" stroke="var(--line)" strokeWidth="2" />
      {children}
    </svg>
  );
};
