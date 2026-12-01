import { z } from 'zod';

export const registerSchema = z.object(
  {
    email: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Email is required'
            : 'Email must be a string',
      })
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: 'Invalid email address' })),
    password: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Password is required'
            : 'Password must be a string',
      })
      .min(8, { error: 'Password must be at least 8 characters' })
      .max(72, { error: 'Password must be at most 72 characters' }),
  },
  {
    error: (issue) =>
      issue.input === undefined
        ? 'Request body is required'
        : 'Request body must be a JSON object',
  },
);

export type RegisterDto = z.infer<typeof registerSchema>;
