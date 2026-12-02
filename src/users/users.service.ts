import { Injectable } from '@nestjs/common';
import { HashingService } from '../hashing/hashing.service.js';
import type { User } from './types/user.type.js';
import { UsersRepository } from './users.repository.js';

export interface CreateUserInput {
  email: string;
  /** Plain-text password; hashed here before it is stored. */
  password: string;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly hashingService: HashingService,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const passwordHash: string = await this.hashingService.hash(input.password);
    return this.usersRepository.create({ email: input.email, passwordHash });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }
}
