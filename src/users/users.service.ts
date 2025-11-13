import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
// Importar 'Prisma' para tipos, e 'Role' e 'User'
import { Role, User, Prisma } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
// Importar bcrypt para criptografia
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Criar usuário (dono ou funcionário)
  async create(dto: CreateUserDto) {
    // 1. Criptografar a senha (Importante para segurança)
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 2. Definir o 'role' padrão (se não for fornecido)
    const role = dto.role || Role.CLIENTE;

    // 3. Montar o objeto 'data' manualmente (CORREÇÃO DO ERRO TS2322)
    const data: Prisma.UserCreateInput = {
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: role,
    };

    // 4. Conectar à empresa APENAS se empresaId for fornecido
    // Se 'empresaId' for null ou undefined, ele não tenta conectar
    if (dto.empresaId) {
      data.empresa = {
        connect: { id: dto.empresaId },
      };
    }

    // 5. Criar o usuário no banco
    return this.prisma.user.create({
      data: data,
    });
  }

  // Listar usuários de uma empresa
  async findAllByEmpresa(empresaId: number): Promise<User[]> {
    return this.prisma.user.findMany({
      where: { empresaId },
      // CORREÇÃO: Removi o 'select'
      // O 'select' anterior estava incompleto e conflitava
      // com o tipo de retorno Promise<User[]>.
    });
  }

  // Buscar usuário por email
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  // Buscar usuário por id
  async findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  // Atualizar usuário
  async update(id: number, data: Partial<User>): Promise<User> {
    // CORREÇÃO DE SEGURANÇA: Criptografar senha se ela for atualizada
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  // Remover usuário
  async remove(id: number): Promise<User> {
    return this.prisma.user.delete({ where: { id } });
  }
}