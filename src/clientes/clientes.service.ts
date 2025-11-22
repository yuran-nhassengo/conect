import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { UpdateClienteDto } from './dto/update-cliente.dto';
import { CreateClienteDto } from './create-cliente.dto';

@Injectable()
export class ClientesService {
  constructor(private prisma: PrismaService) {}

  // Helper para buscar a empresa do usuário
  private async getEmpresaId(userId: number): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { empresaId: true },
    });
    if (!user || !user.empresaId) {
      throw new NotFoundException('Usuário ou Empresa não encontrado.');
    }
    return user.empresaId;
  }

  async create(userId: number, data: CreateClienteDto) {
    const empresaId = await this.getEmpresaId(userId);

    // Cria o cliente apenas com dados pessoais
    return this.prisma.cliente.create({
      data: {
        ...data,
        empresaId: empresaId,
        // A linha "userId: userId" FOI REMOVIDA DAQUI (esta é a correção)
      },
    });
  }

  async findAll(userId: number) {
    const empresaId = await this.getEmpresaId(userId);

    return this.prisma.cliente.findMany({
      where: { empresaId },
      include: {
        // Opcional: mostrar quantos empréstimos ativos ele tem
        _count: {
          select: { emprestimos: { where: { status: 'ATIVO' } } },
        },
      },
    });
  }

  async findOne(userId: number, id: number) {
    const empresaId = await this.getEmpresaId(userId);

    const cliente = await this.prisma.cliente.findFirst({
      where: {
        id,
        empresaId,
      },
      include: {
        user: true, // Estado da conta
        emprestimos: {
          orderBy: { dataEmprestimo: 'desc' },
          include: { pagamentos: true },
        },
      },
    });

    if (!cliente) throw new NotFoundException('Cliente não encontrado');

    // Calcula dívida atual
    let dividaAtual = 0;

    const emprestimosDetalhados = cliente.emprestimos.map((emp) => {
      const totalPago = (emp.pagamentos || []).reduce(
        (s, p) => s + Number(p.valorPago),
        0,
      );
      const juros =
        (Number(emp.valorPrincipal) * Number(emp.jurosPercent || 0)) / 100;
      const totalDevido = Number(emp.valorPrincipal) + juros;
      const dividaRestante = totalDevido - totalPago;
      const hoje = new Date();
      const vencimento = new Date(emp.dataVencimento);
      const atrasado = dividaRestante > 0 && vencimento < hoje;

      // Soma dívida atual
      dividaAtual += dividaRestante > 0 ? dividaRestante : 0;

      return {
        ...emp,
        totalPago,
        juros,
        totalDevido,
        dividaRestante,
        atrasado,
      };
    });

    return {
      ...cliente,
      emprestimos: emprestimosDetalhados,
      dividaAtual,
      user: cliente.user
        ? {
            id: cliente.user.id,
            email: cliente.user.email,
            role: cliente.user.role,
            isBlocked: !cliente.user.isActive, // você pode criar um campo real isBlocked se tiver no schema
          }
        : null,
    };
  }

  async update(userId: number, id: number, data: UpdateClienteDto) {
    // Apenas para verificar a permissão
    const clienteExistente = await this.prisma.cliente.findFirst({
      where: { id, empresaId: await this.getEmpresaId(userId) },
    });
    if (!clienteExistente) {
      throw new NotFoundException('Cliente não encontrado.');
    }

    return this.prisma.cliente.update({
      where: { id },
      data,
    });
  }

  async remove(userId: number, id: number) {
    // Apenas para verificar a permissão
    const clienteExistente = await this.prisma.cliente.findFirst({
      where: { id, empresaId: await this.getEmpresaId(userId) },
    });
    if (!clienteExistente) {
      throw new NotFoundException('Cliente não encontrado.');
    }

    // Cuidado: Adicione onDelete: Cascade no schema se quiser
    // apagar todos os empréstimos e pagamentos juntos.
    // Por padrão, o Prisma não deixará apagar um cliente
    // que tenha empréstimos (o que é bom para segurança).
    try {
      return await this.prisma.cliente.delete({
        where: { id },
      });
    } catch (error) {
      // Lança um erro se o cliente tiver empréstimos
      throw new NotFoundException(
        'Não pode apagar cliente com empréstimos ativos. Remova os empréstimos primeiro.',
      );
    }
  }

  // cliente.service.ts

  // ===========================
  // Estatísticas de clientes
  // ===========================
  async getEstatisticas(empresaId: number) {
    if (!empresaId) {
      return {
        ativos: 0,
        atrasado: 0,
        liquidado: 0,
        renovado: 0,
      };
    }

    // Contagem de clientes por status de empréstimo
    const [ativos, atrasado, liquidado, renovado] = await Promise.all([
      this.prisma.cliente.count({
        where: {
          empresaId,
          emprestimos: { some: { status: 'ATIVO' } },
        },
      }),
      this.prisma.cliente.count({
        where: {
          empresaId,
          emprestimos: { some: { status: 'ATRASADO' } },
        },
      }),
      this.prisma.cliente.count({
        where: {
          empresaId,
          emprestimos: { some: { status: 'LIQUIDADO' } },
        },
      }),
      this.prisma.cliente.count({
        where: {
          empresaId,
          emprestimos: { some: { status: 'RENOVADO' } },
        },
      }),
    ]);

    return { ativos, atrasado, liquidado, renovado };
  }
}
