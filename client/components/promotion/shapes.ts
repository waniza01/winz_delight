const cuspedArch =
  'M24 352V150A30 30 0 0 1 44 106A32 32 0 0 1 80 74A34 34 0 0 1 122 56Q150 52 160 26Q170 52 198 56A34 34 0 0 1 240 74A32 32 0 0 1 276 106A30 30 0 0 1 296 150V352Z';

const pointedArch = 'M24 352V172C24 112 104 98 160 26C216 98 296 112 296 172V352Z';

type Box = { left: number; top: number; right: number; bottom: number };

const scallopedEdge = ({ left, top, right, bottom }: Box, columns: number, rows: number) => {
  const width = (right - left) / columns;
  const height = (bottom - top) / rows;
  const steps = (count: number) => Array.from({ length: count }, (_, index) => index + 1);
  const arc = (radius: number, x: number, y: number) =>
    `A${radius} ${radius} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
  return [
    `M${left} ${top}`,
    ...steps(columns).map((step) => arc(width / 2, left + step * width, top)),
    ...steps(rows).map((step) => arc(height / 2, right, top + step * height)),
    ...steps(columns).map((step) => arc(width / 2, right - step * width, bottom)),
    ...steps(rows).map((step) => arc(height / 2, left, bottom - step * height)),
    'Z',
  ].join('');
};

export const windowShapes = {
  'cusped-arch': cuspedArch,
  'pointed-arch': pointedArch,
  lace: scallopedEdge({ left: 28, top: 30, right: 292, bottom: 338 }, 8, 9),
} as const;

export type WindowShape = keyof typeof windowShapes;

export const isWindowShape = (shape: string): shape is WindowShape => shape in windowShapes;

export const starPath =
  'M0-9L2.6-3.6L8.6-2.8L4.2 1.4L5.3 7.3L0 4.5L-5.3 7.3L-4.2 1.4L-8.6-2.8L-2.6-3.6Z';
export const moonPath = 'M4-13A13 13 0 1 0 12 7A10.5 10.5 0 1 1 4-13Z';
export const lanternPath = 'M0-14L9-3H-9ZM-9-3H9L7 18H-7ZM-5 18H5V22H-5ZM0-3V18';
