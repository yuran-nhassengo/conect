import { Module } from '@nestjs/common';
import { ClientesService } from './clientes.service';
import { ClientesController } from './clientes.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
// 1. Importar o UsersModule
import { UsersModule } from 'src/users/users.module';

@Module({
  // 2. Adicionar o UsersModule aos imports
  imports: [PrismaModule, UsersModule],
  controllers: [ClientesController],
  providers: [ClientesService],
})
export class ClientesModule {}