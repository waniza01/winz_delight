import { useSyncExternalStore } from 'react';

type Notification = {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
};

const visibleFor = 7000;
const listeners = new Set<() => void>();
let current: Notification | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const show = (notification: Notification | null) => {
  current = notification;
  listeners.forEach((listener) => listener());
};

export const dismiss = () => show(null);

export const notify = (message: string, action?: Notification['action']) => {
  clearTimeout(timer);
  timer = setTimeout(dismiss, visibleFor);
  show({ id: Date.now(), message, action });
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useNotification = () => useSyncExternalStore(subscribe, () => current);
