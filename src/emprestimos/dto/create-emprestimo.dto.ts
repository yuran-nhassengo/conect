import {
  IsNumber,
  IsDateString,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEmprestimoDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  valorPrincipal: number;

  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  jurosPercent: number;

  @IsDateString()
  @IsNotEmpty()
  dataEmprestimo: Date;

  @IsDateString()
  @IsNotEmpty()
  dataVencimento: Date;

  @IsString()
  @IsOptional()
  bemPenhorado?: string;

  @IsInt() // O ID do cliente que está recebendo o empréstimo
  @IsNotEmpty()
  @Type(() => Number)
  clienteId: number;
}
