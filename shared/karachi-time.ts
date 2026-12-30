const timeZone = 'Asia/Karachi';
const dayInMilliseconds = 86_400_000;

const wallClock = new Intl.DateTimeFormat('en-CA', {
  timeZone,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const partsOf = (instant: number) =>
  Object.fromEntries(wallClock.formatToParts(instant).map(({ type, value }) => [type, value]));

const offsetAt = (instant: number) => {
  const { year, month, day, hour, minute, second } = partsOf(instant);
  const local = Date.UTC(+year!, +month! - 1, +day!, +hour!, +minute!, +second!);
  return local - instant;
};

const midnight = (utcMidnight: number) => (utcMidnight - offsetAt(utcMidnight)) / 1000;

export const startOfDay = (date: string) => midnight(Date.parse(`${date}T00:00:00Z`));

export const endOfDay = (date: string) =>
  midnight(Date.parse(`${date}T00:00:00Z`) + dayInMilliseconds);

export const toDateInput = (seconds: number) => {
  const { year, month, day } = partsOf(seconds * 1000);
  return `${year}-${month}-${day}`;
};

export const lastDayBefore = (seconds: number) => toDateInput(seconds - 1);

export const formatDay = (date: string, options: Intl.DateTimeFormatOptions = {}) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    ...options,
  });

export const nowInSeconds = () => Math.floor(Date.now() / 1000);
