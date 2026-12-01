import { Injectable } from '@nestjs/common';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  register(dto: RegisterDto) {}
}
