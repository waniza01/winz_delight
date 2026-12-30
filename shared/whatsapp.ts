export type MessageLine = readonly [label: string, value: string];

export const composeMessage = (opening: string, lines: readonly MessageLine[]) =>
  [
    opening,
    ...lines.filter(([, value]) => value.trim()).map(([label, value]) => `${label}: ${value}`),
  ].join('\n');

export const whatsappLink = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
