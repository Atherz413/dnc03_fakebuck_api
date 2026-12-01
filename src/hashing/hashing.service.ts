import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';

/** Password hashing with argon2id, using the library's default cost. */
@Injectable()
export class HashingService {
  hash(plain: string): Promise<string> {
    return argon2.hash(plain, { type: argon2.argon2id });
  }

  /** `false` for a wrong password or a malformed hash. */
  async verify(hash: string, plain: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }
}
