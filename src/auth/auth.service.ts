import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private prisma = new PrismaClient();

  constructor(private readonly jwtService: JwtService) {}

  async register(data: {
    name: string;
    email: string;
    password: string;
    role?: Role;
    empresaId?: number;
  }) {
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) throw new BadRequestException('Email já registrado');

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role || Role.CLIENTE,
        empresaId: data.empresaId ?? null,
        clienteId: null,
      },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      empresaId: user.empresaId,
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException('Email ou senha inválidos');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new BadRequestException('Email ou senha inválidos');

    const payload = {
      name: user.name,
      sub: user.id,
      email: user.email,
      role: user.role,
      empresaId: user.empresaId,
    };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });

    return { accessToken };
  }
}
