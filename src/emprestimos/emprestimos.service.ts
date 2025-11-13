import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { UpdateEmprestimoDto } from './dto/update-emprestimo.dto';
import { Emprestimo, Pagamento } from '@prisma/client';

// O tipo de retorno que inclui os cálculos
export type EmprestimoComCalculos = Emprestimo & {
  valorJuros: number;
  valorTotal: number;
  totalPago: number;
  valorEmFalta: number;
};

@Injectable()
export class EmprestimosService {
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

  // Função de cálculo
  private calcularValores(
    emprestimo: Emprestimo & { pagamentos: Pagamento[] },
  ): EmprestimoComCalculos {
    const valorJuros =
      emprestimo.valorPrincipal * (emprestimo.jurosPercent / 100);
    const valorTotal = emprestimo.valorPrincipal + valorJuros;

    // Soma todos os pagamentos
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

  async create(userId: number, data: CreateEmprestimoDto) {
    const empresaId = await this.getEmpresaId(userId);

    // Verifica se o cliente pertence à mesma empresa
    const cliente = await this.prisma.cliente.findFirst({
      where: { id: data.clienteId, empresaId: empresaId },
    });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado nesta empresa.');
    }

    const novoEmprestimo = await this.prisma.emprestimo.create({
      data: {
        ...data,
        empresaId: empresaId,
        userId: userId, // Funcionário que registou
      },
      include: { pagamentos: true }, // Inclui pagamentos (lista vazia)
    });

    return this.calcularValores(novoEmprestimo);
  }

  async findAll(userId: number) {
    const empresaId = await this.getEmpresaId(userId);

    const emprestimos = await this.prisma.emprestimo.findMany({
      where: { empresaId },
      include: { pagamentos: true, cliente: { select: { nome: true } } },
    });

    return emprestimos.map(this.calcularValores);
  }

  async findOne(userId: number, id: number) {
    const empresaId = await this.getEmpresaId(userId);

    const emprestimo = await this.prisma.emprestimo.findFirst({
      where: { id, empresaId },
      include: { pagamentos: true, cliente: true },
    });

    if (!emprestimo) {
      throw new NotFoundException('Empréstimo não encontrado.');
    }
    return this.calcularValores(emprestimo);
  }

  async update(userId: number, id: number, data: UpdateEmprestimoDto) {
    // Apenas verifica a permissão
    await this.findOne(userId, id);

    const emprestimoAtualizado = await this.prisma.emprestimo.update({
      where: { id },
      data,
      include: { pagamentos: true, cliente: true },
    });

    return this.calcularValores(emprestimoAtualizado);
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);
    return this.prisma.emprestimo.delete({ where: { id } });
  }
}
