import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
// Importar 'Prisma' para tipos, e 'Role' e 'User'
import { Role, User, Prisma } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
// Importar bcrypt para criptografia
import * as bcrypt from 'bcrypt';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  // Criar usuário (dono ou funcionário)
  async create(userId: number, empresaId: number, dto: CreateUserDto) {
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

  // Criar conta do cliente
  async criarContaCliente(clienteId: number, empresaId: number) {
    const cliente = await this.prisma.cliente.findUnique({
      where: { id: clienteId },
    });
    if (!cliente) throw new NotFoundException('Cliente não encontrado.');
    if (!cliente.email)
      throw new BadRequestException('Cliente não tem email cadastrado.');

    // opcional: garantir que o cliente pertence à empresa do usuário
    if (Number(cliente.empresaId) !== Number(empresaId)) {
      throw new BadRequestException(`Cliente não pertence à sua empresa.`);
    }

    // Gera senha temporária
    const tempPassword = Math.random().toString(36).substring(2, 10);

    // Cria o user
    const newUser = await this.prisma.user.create({
      data: {
        name: cliente.nome,
        email: cliente.email,
        password: await bcrypt.hash(tempPassword, 10),
        role: 'CLIENTE',
        empresaId: empresaId,
        clienteId: cliente.id,
        isActive: true,
      },
    });

    // Envia email
    await this.mail.sendEmail({
      to: cliente.email,
      subject: 'Credenciais Temporárias - Conecta Crédito',
      html: `
        <p>Olá, ${cliente.nome}</p>
        <p>Sua conta foi criada. Aqui estão suas credenciais:</p>
        <b>Email:</b> ${cliente.email}<br/>
        <b>Senha temporária:</b> ${tempPassword}<br/><br/>
        <p>Recomendamos alterar a senha no primeiro acesso.</p>
      `,
    });

    return { message: 'Conta criada e credenciais enviadas.', newUser };
  }

  // Reenviar credenciais
  async reenviarCredenciais(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { cliente: true },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado.');

    const tempPassword = Math.random().toString(36).substring(2, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: await bcrypt.hash(tempPassword, 10),
      },
    });

    await this.mail.sendEmail({
      to: user.email,
      subject: 'Novas Credenciais - Conecta Crédito',
      html: `
        <p>Olá, ${user.cliente?.nome}</p>
        <p>Aqui estão suas novas credenciais:</p>
        <b>Email:</b> ${user.email}<br/>
        <b>Senha temporária:</b> ${tempPassword}<br/>
      `,
    });

    return { message: 'Credenciais reenviadas com sucesso.' };
  }

  // Remover usuário
  async remove(id: number): Promise<User> {
    return this.prisma.user.delete({ where: { id } });
  }
}
