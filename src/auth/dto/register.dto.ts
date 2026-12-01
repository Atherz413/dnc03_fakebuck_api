import { z } from 'zod';

export const registerSchema = z.object(
  {
    email: z
      .string('Email is required and must be a string')
      .trim()
      .toLowerCase()
      .pipe(
        z
          .email('Email must be a valid email address')
          .max(254, 'Email must be at most 254 characters'),
      ),
    password: z
      .string('Password is required and must be a string')
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters')
      .regex(
        /^[A-Za-z0-9@_!]+$/,
        'Password may only contain letters, numbers, and @ _ !',
      ),
  },
  'Request body is required and must be an object',
);

export type RegisterDto = z.infer<typeof registerSchema>;
