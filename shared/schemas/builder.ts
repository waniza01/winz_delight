import { z } from 'zod';
import { requiredText } from './common';

export const builderItemInput = z.object({
  name: requiredText('Name', 40),
  isAvailable: z.boolean(),
});

export type BuilderItemInput = z.output<typeof builderItemInput>;
