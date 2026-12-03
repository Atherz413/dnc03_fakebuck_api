import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { UserNotFoundError } from './user.errors.js';
import { UserRepository } from './user.repository.js';
import type { User, UserCredentials, UserProfile } from './user.types.js';

export interface CreateUserInput {
  email: string;
  password: string;
}

@Injectable()
export class UserService {
  constructor(
    private readonly hashService: HashService,
    private readonly userRepository: UserRepository,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const passwordHash = await this.hashService.hash(input.password);

    return this.userRepository.create({ email: input.email, passwordHash });
  }

  findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  // Throws UserNotFoundError when no user has this id, or the id isn't a UUID.
  async getProfile(id: string): Promise<UserProfile> {
    const profile = await this.userRepository.findProfileById(id);

    if (!profile) {
      throw new UserNotFoundError();
    }

    return profile;
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.userRepository.findCredentialsByEmail(email);
  }
}
