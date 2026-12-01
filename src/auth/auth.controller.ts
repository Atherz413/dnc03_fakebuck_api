import { Body, Controller, Post } from '@nestjs/common';
import type { UserResponse } from '../users/types/user-response.type.js';
import { AuthService } from './auth.service.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    async register(
        @Body({ schema: registerSchema }) body: RegisterDto,
    ): Promise<{ data: UserResponse }> {
        const user: UserResponse = await this.authService.register(body);
        return { data: user };
    }
}
