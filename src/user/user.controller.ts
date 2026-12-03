import { Controller, Get, Header, Param } from '@nestjs/common';
import { UserService } from './user.service.js';
import type { UserProfile } from './user.types.js';

// Signed-in only, like every route without @Public(): AccessTokenGuard runs
// before the id is looked at, so signed-out callers can't probe which ids
// exist.
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // No schema on the id: a malformed one is a 404 USER_NOT_FOUND, not a
  // VALIDATION_ERROR, because it comes from a URL rather than a form.
  @Get(':id')
  // Signed-in only, and an edited profile must show at once.
  @Header('Cache-Control', 'no-store')
  async getProfile(@Param('id') id: string): Promise<{ data: UserProfile }> {
    const profile = await this.userService.getProfile(id);

    return { data: profile };
  }
}
