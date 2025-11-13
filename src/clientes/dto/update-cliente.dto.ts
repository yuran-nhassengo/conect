import { PartialType } from '@nestjs/mapped-types';
import { CreateClienteDto } from '../create-cliente.dto';

// UpdateClienteDto herda todos os campos do CreateClienteDto,
// mas marca todos eles como opcionais.
export class UpdateClienteDto extends PartialType(CreateClienteDto) {}
