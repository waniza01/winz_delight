import { z } from 'zod';
import { requiredText } from './common';

export const saltRequest = z.object({ username: requiredText('User name', 60) });

export const loginRequest = saltRequest.extend({
  proof: z.string().regex(/^[0-9a-f]{64}$/),
});
