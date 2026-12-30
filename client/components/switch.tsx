import { classNames } from '@client/lib/class-names';

type Props = {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  isDisabled?: boolean;
};

export const Switch = ({ label, isOn, onChange, isDisabled }: Props) => (
  <button
    type="button"
    role="switch"
    aria-checked={isOn}
    aria-label={label}
    disabled={isDisabled}
    onClick={() => onChange(!isOn)}
    className="grid min-h-11 w-15 flex-none place-items-center"
  >
    <span
      className={classNames(
        'flex h-[30px] w-[52px] items-center rounded-full p-1 transition-colors',
        isOn ? 'bg-leaf' : 'bg-[#8c7a7d]',
      )}
    >
      <span
        className={classNames(
          'size-[22px] rounded-full bg-white transition-transform motion-reduce:transition-none',
          isOn && 'translate-x-[22px]',
        )}
      />
    </span>
  </button>
);
