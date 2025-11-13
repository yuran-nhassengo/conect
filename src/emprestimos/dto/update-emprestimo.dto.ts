import { PartialType } from '@nestjs/mapped-types';
import { CreateEmprestimoDto } from './create-emprestimo.dto';

// Permite atualizar qualquer campo do empréstimo (ex: status, datas)
export class UpdateEmprestimoDto extends PartialType(CreateEmprestimoDto) {
  // Poderíamos adicionar campos específicos de atualização aqui,
  // como por exemplo, o status:
  // @IsString()
  // @IsOptional()
  // status?: string;
}