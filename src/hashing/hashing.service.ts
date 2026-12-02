import { Injectable, type OnModuleInit } from '@nestjs/common';
import argon2 from 'argon2';

/** Password hashing with argon2id, using the library's default cost. */
@Injectable()
export class HashingService implements OnModuleInit {
  private dummyHash?: Promise<string>;

  /** Made at startup, so the first unknown-user check isn't slower than the rest. */
  async onModuleInit(): Promise<void> {
    this.dummyHash = this.hash('dummy-password-for-timing');
    await this.dummyHash;
  }

  hash(plain: string): Promise<string> {
    return argon2.hash(plain, { type: argon2.argon2id });
  }

  /**
   * Checks `plain` against `hash`. With no hash (unknown user), a dummy hash
   * is checked instead and the answer is `false`, so the response time does
   * not reveal which accounts exist.
   */
  async verify(
    hash: string | null | undefined,
    plain: string,
  ): Promise<boolean> {
    if (!hash) {
      this.dummyHash ??= this.hash('dummy-password-for-timing');
      await argon2.verify(await this.dummyHash, plain);
      return false;
    }
    return argon2.verify(hash, plain);
  }
}
