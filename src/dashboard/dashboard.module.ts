import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { UsersModule } from '../users/users.module'; // se precisar acessar UserEntity
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [UsersModule, PrismaModule], // importe outros módulos se necessário
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
