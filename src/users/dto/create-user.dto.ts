import {
  IsString,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  IsEnum,
  MinLength,
  IsNumber,
} from 'class-validator';
// Importe o Enum 'Role' do seu cliente Prisma
import { Role } from '@prisma/client';

// Deve ser uma 'class' para validação
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsEnum(Role)
  @IsOptional() // Opcional, pois vamos definir um padrão no service
  role?: Role;

  @IsNumber()
  @IsOptional()
  empresaId?: number | null;

  // O campo 'isOwner' não está no seu 'schema.prisma'
  // A lógica de "dono" deve ser controlada pelo campo 'role'
  // (ex: role: Role.EMPRESA_DONO)
}
