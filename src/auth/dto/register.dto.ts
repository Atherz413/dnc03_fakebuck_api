import { z } from 'zod';
import { bodyObjectOptions } from './body-object.options.js';
import { emailSchema } from './email.schema.js';
import { passwordSchema } from './password.schema.js';

export const registerSchema = z.object(
  {
    email: emailSchema,
    password: passwordSchema.min(8, {
      error: 'Password must be at least 8 characters',
    }),
  },
  bodyObjectOptions,
);

export type RegisterDto = z.infer<typeof registerSchema>;
