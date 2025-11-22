export class CreateClienteDto {
  nome: string;
  contacto: string;
  email?: string;
  bi?: string;

  morada?: string;
  nuit?: string;
  dataNascimento?: Date;
  genero?: string;
  fotoPerfil?: string;
}
