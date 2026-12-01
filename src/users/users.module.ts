import { Module } from '@nestjs/common';
import { HashingModule } from '../hashing/hashing.module.js';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [PersistenceModule, HashingModule],
  providers: [UsersService, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}
