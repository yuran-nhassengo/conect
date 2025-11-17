import {
  BadRequestException,
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/user.decorator';
import { UserEntity } from '../users/entities/user.entity';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getDashboard(@User() user: UserEntity, @Req() req: Request) {
    console.log('Requisição recebida em /dashboard');
    console.log('Usuário:', user);

    if (!user.empresaId) {
      throw new BadRequestException('Usuário não pertence a nenhuma empresa');
    }
    console.log('Requisição recebida em /dashboard');
    console.log('Headers:', req.headers);
    console.log('Usuário (JWT guard passou):', user);

    return this.dashboardService.getDashboard(user.empresaId);
  }
}
