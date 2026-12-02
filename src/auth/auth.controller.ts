import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import type { AccessToken } from '../token/types/access-token.type.js';
import {
    toUserResponse,
    type UserResponseDto,
} from '../users/dto/user-response.dto.js';
import type { User } from '../users/types/user.type.js';
import { AuthService } from './auth.service.js';
import {
    toLoginResponse,
    type LoginResponseDto,
} from './dto/login-response.dto.js';
import { loginSchema, type LoginDto } from './dto/login.dto.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    async register(
        @Body({ schema: registerSchema }) body: RegisterDto,
    ): Promise<{ data: UserResponseDto }> {
        const user: User = await this.authService.register(body);
        return { data: toUserResponse(user) };
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(
        @Body({ schema: loginSchema }) body: LoginDto,
    ): Promise<{ data: LoginResponseDto }> {
        const token: AccessToken = await this.authService.login(body);
        return { data: toLoginResponse(token) };
    }
}
