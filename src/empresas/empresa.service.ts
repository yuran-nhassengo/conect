import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmpresaDTO } from './dto/empresa.dto';

@Injectable()
export class EmpresaService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, empresaId: number, data: EmpresaDTO) {}
}
