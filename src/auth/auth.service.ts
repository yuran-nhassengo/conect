import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { CreateUserDto } from 'src/users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // Registro de usuário
  async register(data: CreateUserDto) {
    // Verifica se já existe usuário com o mesmo email
    const existingUser = await this.usersService.findByEmail(data.email);
    if (existingUser) {
      throw new UnauthorizedException('Email já cadastrado.');
    }

    // Cria o usuário
    const user = await this.usersService.create({
      ...data,
      role: data.role ?? Role.CLIENTE, // default como CLIENTE
      empresaId: data.empresaId ?? null, // usa empresaId do DTO
    });

    // Gera token JWT
    const token = this.generateToken(user.id, user.role);

    return { user, token };
  }

  // Login de usuário
  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou senha inválidos.');
    }

    const token = this.generateToken(user.id, user.role);

    return { user, token };
  }

  // Gera JWT
  private generateToken(userId: number, role: Role) {
    return this.jwtService.sign({
      sub: userId,
      role,
    });
  }
}
