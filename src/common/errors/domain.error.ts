/**
 * A broken business rule. Knows nothing about HTTP or any library:
 * the transport layer (e.g. the HTTP exception filter) decides how to answer it.
 */
export abstract class DomainError extends Error {
  /** Stable, machine-readable `UPPER_SNAKE_CASE` code. */
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
