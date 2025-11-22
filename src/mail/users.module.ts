import { Module } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { MailModule } from '../mail/mail.module';
import { UsersController } from 'src/users/users.controller';
import { UsersService } from 'src/users/users.service';

@Module({
  imports: [MailModule],
  controllers: [UsersController],
  providers: [UsersService, PrismaService],
})
export class UsersModule {}
