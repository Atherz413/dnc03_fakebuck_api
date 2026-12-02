import { z } from 'zod';

/**
 * Trimmed and lower-cased before it is validated, so register and login
 * always compare the same value.
 */
export const emailSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'Email is required'
        : 'Email must be a string',
  })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Invalid email address' }));
