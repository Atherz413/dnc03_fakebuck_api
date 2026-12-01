import { Injectable } from '@nestjs/common';
import { HashingService } from '../hashing/hashing.service.js';
import type { UserResponse } from './types/user-response.type.js';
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

  async create(input: CreateUserInput): Promise<UserResponse> {
    const passwordHash: string = await this.hashingService.hash(input.password);
    return this.usersRepository.create({ email: input.email, passwordHash });
  }
}
