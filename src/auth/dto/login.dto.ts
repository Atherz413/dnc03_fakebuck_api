import { z } from 'zod';
import { bodyObjectOptions } from './body-object.options.js';
import { emailSchema } from './email.schema.js';
import { passwordSchema } from './password.schema.js';

/** No minimum password length: a password set under an older rule still signs in. */
export const loginSchema = z.object(
  {
    email: emailSchema,
    password: passwordSchema,
  },
  bodyObjectOptions,
);

export type LoginDto = z.infer<typeof loginSchema>;
