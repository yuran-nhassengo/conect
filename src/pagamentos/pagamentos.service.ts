import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
// 1. Importar os Enums que vamos usar
import { PagamentoTipo, EmprestimoStatus, Prisma } from '@prisma/client';

@Injectable()
export class PagamentosService {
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

  async create(userId: number, data: CreatePagamentoDto) {
    const empresaId = await this.getEmpresaId(userId);

    // 1. Verifica se o empréstimo existe e pertence à empresa do usuário
    const emprestimo = await this.prisma.emprestimo.findFirst({
      where: {
        id: data.emprestimoId,
        empresaId: empresaId,
      },
    });

    if (!emprestimo) {
      throw new NotFoundException('Empréstimo não encontrado nesta empresa.');
    }

    // 2. Cria o pagamento
    const pagamento = await this.prisma.pagamento.create({
      data: {
        valorPago: data.valorPago,
        dataPagamento: data.dataPagamento,
        tipo: data.tipo, // Agora o tipo já vem validado como Enum
        emprestimoId: data.emprestimoId,
        registadoPorUserId: userId, // O funcionário que registou
      },
    });

    // 3. Lógica de negócio PÓS-PAGAMENTO
    // (Esta lógica de atualização do empréstimo pode ser complexa e
    // pode ser movida para o emprestimo.service)

    // --- CORREÇÃO DO ERRO TS2367 ---
    // Compara Enum com Enum (letras maiúsculas)
    if (data.tipo === PagamentoTipo.JUROS) {
      // Exemplo: Renova a data de vencimento por mais 30 dias
      const novaDataVencimento = new Date(emprestimo.dataVencimento);
      novaDataVencimento.setDate(novaDataVencimento.getDate() + 30);

      await this.prisma.emprestimo.update({
        where: { id: emprestimo.id },
        data: {
          dataVencimento: novaDataVencimento,
          status: EmprestimoStatus.RENOVADO, // Usa o Enum
        },
      });
    }

    // (Futuro: Adicionar lógica para 'PagamentoTipo.LIQUIDACAO_TOTAL')
    // if (data.tipo === PagamentoTipo.LIQUIDACAO_TOTAL) {
    //   await this.prisma.emprestimo.update({
    //     where: { id: emprestimo.id },
    //     data: {
    //       status: EmprestimoStatus.LIQUIDADO,
    //     },
    //   });
    // }

    return pagamento;
  }

  async findAllByEmprestimo(userId: number, emprestimoId: number) {
    const empresaId = await this.getEmpresaId(userId);

    // Verifica se o empréstimo pertence à empresa
    const emprestimo = await this.prisma.emprestimo.findFirst({
      where: {
        id: emprestimoId,
        empresaId: empresaId,
      },
    });

    if (!emprestimo) {
      throw new NotFoundException('Empréstimo não encontrado.');
    }

    return this.prisma.pagamento.findMany({
      where: { emprestimoId: emprestimoId },
    });
  }
}