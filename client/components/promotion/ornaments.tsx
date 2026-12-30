import { lanternPath, moonPath, starPath, type WindowShape } from './shapes';

const hangingThreads = 'M42 8V34M278 8V46M88 8V24';
const nightStars = [
  [88, 34],
  [112, 58],
  [222, 30],
  [240, 66],
  [68, 84],
] as const;

const EidOrnaments = () => (
  <g fill="var(--greeting)">
    <path d={hangingThreads} stroke="var(--line)" />
    <path d={moonPath} transform="translate(40 50)" />
    <path d={starPath} transform="translate(278 56)" />
    <path d={starPath} transform="translate(88 30) scale(.6)" />
  </g>
);

const Lantern = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0-14V${8 - y}`} stroke="var(--line)" />
    <path
      d={lanternPath}
      fill="none"
      stroke="var(--line)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cy="8" r="3" fill="var(--ink)" />
  </g>
);

const RamzanOrnaments = () => (
  <>
    <Lantern x={40} y={48} />
    <Lantern x={280} y={66} />
    {nightStars.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="var(--ink)" />
    ))}
  </>
);

const RibbonBow = () => (
  <g transform="translate(160 20)" fill="var(--line)">
    <path d="M-3 2L-22 34L-13 31L-8 38L3 4ZM3 2L22 34L13 31L8 38L-3 4Z" opacity=".85" />
    <path d="M0 0C-12-16-38-16-36 0C-38 14-12 12 0 0C12-16 38-16 36 0C38 14 12 12 0 0Z" />
    <circle cy="1" r="5.5" fill="var(--surface)" />
  </g>
);

const ornaments = {
  'cusped-arch': EidOrnaments,
  'pointed-arch': RamzanOrnaments,
  lace: RibbonBow,
} as const;

export const Ornaments = ({ shape }: { shape: WindowShape }) => {
  const Decoration = ornaments[shape];
  return <Decoration />;
};
