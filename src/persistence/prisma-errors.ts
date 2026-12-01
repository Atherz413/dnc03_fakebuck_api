import { Prisma } from './generated/prisma/client.js';

/** `true` when a write was rejected by a unique constraint (Prisma `P2002`). */
export function isUniqueViolation(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}
