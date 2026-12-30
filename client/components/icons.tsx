const PathIcon = ({ path, size }: { path: string; size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path d={path} fill="currentColor" />
  </svg>
);

export const PlayIcon = ({ size = 14 }: { size?: number }) => (
  <PathIcon path="M8 5L19 12L8 19Z" size={size} />
);

export const TickIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path
      d="M5 12.5L10 17.5L19 7.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
