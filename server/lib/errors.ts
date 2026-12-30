import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

export const fail = (status: ContentfulStatusCode, message: string): never => {
  throw new HTTPException(status, { message });
};

export const found = <Value>(value: Value | null | undefined, name: string): Value =>
  value ?? fail(404, `${name} was not found`);
