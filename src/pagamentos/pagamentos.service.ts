import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
// 1. Importar os Enums que vamos usar
import { PagamentoTipo, EmprestimoStatus, Prisma } from '@prisma/client';

@Injectable()
export class PagamentosService {
  constructor(private prisma: PrismaService) {}

  // ❌ REMOVIDO: O empresaId será passado diretamente do Controller (via JWT)

  async create(userId: number, empresaId: number, data: CreatePagamentoDto) {
    // 1. Verifica se o empréstimo existe e pertence à empresa do usuário
    const emprestimo = await this.prisma.emprestimo.findFirst({
      where: {
        id: data.emprestimoId,
        empresaId: empresaId, // ✅ Segurança: Filtra pela empresaId passada pelo JWT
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
        tipo: data.tipo,
        emprestimoId: data.emprestimoId,
        registadoPorUserId: userId,
      },
    });

    // 3. Lógica de negócio PÓS-PAGAMENTO
    // Compara Enum com Enum
    if (data.tipo === PagamentoTipo.JUROS) {
      // Exemplo: Renova a data de vencimento por mais 30 dias
      const novaDataVencimento = new Date(emprestimo.dataVencimento);
      novaDataVencimento.setDate(novaDataVencimento.getDate() + 30);

      await this.prisma.emprestimo.update({
        where: { id: emprestimo.id },
        data: {
          dataVencimento: novaDataVencimento,
          status: EmprestimoStatus.RENOVADO,
        },
      });
    }

    // (Futuro: Adicionar lógica para 'PagamentoTipo.LIQUIDACAO_TOTAL')

    return pagamento;
  }

  // ✅ CORREÇÃO: Renomeado de findAllByEmprestimo para findAll.
  // ✅ CORREÇÃO: Assinatura atualizada para aceitar empresaId e emprestimoId opcional.
  async findAll(userId: number, empresaId: number, emprestimoId?: string) {
    // 1. Converte o emprestimoId (string opcional) para number opcional
    const emprestimoIdNum = emprestimoId
      ? parseInt(emprestimoId, 10)
      : undefined;

    // 2. Constrói o filtro de forma condicional
    const where: Prisma.PagamentoWhereInput = {
      emprestimoId: emprestimoIdNum, // Será undefined se não for passado (não filtra)
      emprestimo: {
        empresaId: empresaId, // ✅ Segurança: SEMPRE filtra pela empresa
      },
    };

    // Remove a chave emprestimoId se for undefined, garantindo que o Prisma não tente filtrar por 'NaN'
    if (emprestimoIdNum === undefined || isNaN(emprestimoIdNum)) {
      delete where.emprestimoId;
    }

    // 3. Verifica se o usuário quer filtrar por um empréstimo específico
    // NOTA: Não é necessário verificar a existência do empréstimo se apenas retornamos
    // um array vazio se o filtro não corresponder a nada.
    // O filtro where: { emprestimoId: X, emprestimo: { empresaId: Y } } já garante a segurança.

    return this.prisma.pagamento.findMany({
      where: where,
      include: {
        emprestimo: {
          include: {
            cliente: {
              select: {
                id: true,
                nome: true,
              },
            },
          },
        },
      },
    });
  }
}
