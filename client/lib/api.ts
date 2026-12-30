import { hc } from 'hono/client';
import type { App } from '@server/app';

export const api = hc<App>('/').api;

type Reply<Data> = {
  ok: boolean;
  status: number;
  json: () => Promise<Data>;
};

export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export const readMessage = (body: unknown) =>
  typeof body === 'object' && body !== null && 'message' in body
    ? String(body.message)
    : 'Something went wrong. Please try again.';

export const request = async <Data>(pending: Promise<Reply<Data>>) => {
  const reply = await pending;
  if (reply.ok) return reply.json();
  throw new RequestError(readMessage(await reply.json().catch(() => null)), reply.status);
};
