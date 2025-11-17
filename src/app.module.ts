import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ClientesModule } from './clientes/clientes.module';
import { JwtStrategy } from './auth/jwt.strategy';
import { EmprestimosModule } from './emprestimos/emprestimos.module';
import { PagamentosModule } from './pagamentos/pagamentos.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    AuthModule,
    ClientesModule,
    ClientesModule,
    DashboardModule,
    EmprestimosModule, // 2. Adicionar o módulo de Empréstimos
    PagamentosModule, // 3. Adicionar o módulo de Pagamentos
  ],
  controllers: [AppController],
  providers: [AppService, JwtStrategy],
})
export class AppModule {}
