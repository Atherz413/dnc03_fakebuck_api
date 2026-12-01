import { Injectable } from '@nestjs/common';
import type { UserResponse } from '../users/types/user-response.type.js';
import { UsersService } from '../users/users.service.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  register(dto: RegisterDto): Promise<UserResponse> {
    return this.usersService.create({
      email: dto.email,
      password: dto.password,
    });
  }
}
