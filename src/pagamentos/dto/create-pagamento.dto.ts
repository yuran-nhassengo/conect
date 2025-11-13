import {
  IsNumber,
  IsDateString,
  IsNotEmpty,
  IsInt,
  IsEnum, // 1. Importar o IsEnum
} from 'class-validator';
import { Type } from 'class-transformer';
import { PagamentoTipo } from '@prisma/client'; // 2. Importar o Enum do Prisma

export class CreatePagamentoDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  valorPago: number;

  @IsDateString()
  @IsNotEmpty()
  dataPagamento: Date;

  @IsEnum(PagamentoTipo) // 3. Usar @IsEnum em vez de @IsString
  @IsNotEmpty()
  tipo: PagamentoTipo; // 4. Mudar o tipo de 'string' para 'PagamentoTipo'

  @IsInt()
  @IsNotEmpty()
  @Type(() => Number)
  emprestimoId: number; // O ID do empréstimo que está sendo pago
}
