import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { classNames } from '@client/lib/class-names';

const looks = {
  primary: 'bg-ink text-white hover:bg-ink/90 disabled:bg-faded',
  whatsapp: 'bg-leaf text-white hover:bg-leaf/90',
  outline: 'border-[1.5px] border-current hover:bg-ink/5',
  danger: 'border-[1.5px] border-rose text-wine hover:bg-blush',
} as const;

const sizes = {
  regular: 'min-h-[50px] px-7 text-base',
  small: 'min-h-11 px-4 text-[15px]',
} as const;

type Look = { look?: keyof typeof looks; size?: keyof typeof sizes };

const buttonClass = ({ look = 'primary', size = 'regular' }: Look, className?: string) =>
  classNames(
    'inline-grid place-items-center rounded-full text-center font-medium transition-colors',
    looks[look],
    sizes[size],
    className,
  );

export const Button = ({ look, size, className, ...props }: ComponentProps<'button'> & Look) => (
  <button type="button" className={buttonClass({ look, size }, className)} {...props} />
);

export const ButtonLink = ({
  look,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & Look) => (
  <Link className={buttonClass({ look, size }, className)} {...props} />
);

export const ButtonAnchor = ({ look, size, className, ...props }: ComponentProps<'a'> & Look) => (
  <a className={buttonClass({ look, size }, className)} {...props} />
);

export const TextButton = ({ className, ...props }: ComponentProps<'button'>) => (
  <button
    type="button"
    className={classNames(
      'min-h-11 font-medium text-wine underline underline-offset-[5px]',
      className,
    )}
    {...props}
  />
);
