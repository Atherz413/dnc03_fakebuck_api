import { z } from 'zod';

/** Required string with an upper bound; callers add their own minimum. */
export const passwordSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'Password is required'
        : 'Password must be a string',
  })
  .max(72, { error: 'Password must be at most 72 characters' });
