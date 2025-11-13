import { Module } from '@nestjs/common';
import { EmprestimosService } from './emprestimos.service';
import { EmprestimosController } from './emprestimos.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule], // Importa o PrismaModule
  controllers: [EmprestimosController],
  providers: [EmprestimosService],
})
export class EmprestimosModule {}