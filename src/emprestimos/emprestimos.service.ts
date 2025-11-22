import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { UpdateEmprestimoDto } from './dto/update-emprestimo.dto';
import { Emprestimo, Pagamento } from '@prisma/client';

// Tipo de retorno com cálculos
export type EmprestimoComCalculos = Emprestimo & {
  valorJuros: number;
  valorTotal: number;
  totalPago: number;
  valorEmFalta: number;
};

@Injectable()
export class EmprestimosService {
  constructor(private prisma: PrismaService) {}

  // Função de cálculo de valores
  private calcularValores(
    emprestimo: Emprestimo & { pagamentos: Pagamento[] },
  ): EmprestimoComCalculos {
    const valorJuros =
      emprestimo.valorPrincipal * (emprestimo.jurosPercent / 100);
    const valorTotal = emprestimo.valorPrincipal + valorJuros;

    const totalPago = emprestimo.pagamentos.reduce(
      (acc, pag) => acc + pag.valorPago,
      0,
    );
    const valorEmFalta = valorTotal - totalPago;

    return {
      ...emprestimo,
      valorJuros,
      valorTotal,
      totalPago,
      valorEmFalta,
    };
  }

  // Cria empréstimo
  async create(userId: number, empresaId: number, data: CreateEmprestimoDto) {
    // Verifica se o cliente pertence à mesma empresa
    const cliente = await this.prisma.cliente.findFirst({
      where: { id: data.clienteId, empresaId },
    });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado nesta empresa.');
    }

    const novoEmprestimo = await this.prisma.emprestimo.create({
      data: {
        ...data,
        empresaId,
        userId, // quem registrou
      },
      include: { pagamentos: true },
    });

    return this.calcularValores(novoEmprestimo);
  }

  // Lista todos os empréstimos da empresa
  async findAll(userId: number, empresaId: number) {
    const emprestimos = await this.prisma.emprestimo.findMany({
      where: { empresaId },
      include: { pagamentos: true, cliente: { select: { nome: true } } },
    });

    return emprestimos.map(this.calcularValores);
  }

  // Busca um empréstimo pelo id
  async findOne(userId: number, empresaId: number, id: number) {
    const emprestimo = await this.prisma.emprestimo.findFirst({
      where: { id, empresaId },
      include: { pagamentos: true, cliente: true },
    });

    if (!emprestimo) {
      throw new NotFoundException('Empréstimo não encontrado.');
    }

    return this.calcularValores(emprestimo);
  }

  // Atualiza empréstimo
  async update(
    userId: number,
    empresaId: number,
    id: number,
    data: UpdateEmprestimoDto,
  ) {
    // Verifica se existe e pertence à empresa
    await this.findOne(userId, empresaId, id);

    const emprestimoAtualizado = await this.prisma.emprestimo.update({
      where: { id },
      data,
      include: { pagamentos: true, cliente: true },
    });

    return this.calcularValores(emprestimoAtualizado);
  }

  // Remove empréstimo
  async remove(userId: number, empresaId: number, id: number) {
    await this.findOne(userId, empresaId, id);
    return this.prisma.emprestimo.delete({ where: { id } });
  }
}
