import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { UpdateEmprestimoDto } from './dto/update-emprestimo.dto';
import { Emprestimo, Pagamento, EmprestimoStatus } from '@prisma/client';
import { podeRenovar } from './emprestimo-status';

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
      (acc, p) => acc + p.valorPago,
      0,
    );
    const valorEmFalta = Math.max(valorTotal - totalPago, 0);
    return { ...emprestimo, valorJuros, valorTotal, totalPago, valorEmFalta };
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

  // -------------------------------
  // RENOVAÇÃO DE EMPRÉSTIMO
  // -------------------------------
  async renovar(
    emprestimoId: number,
    novaDataVencimento: Date,
    novaTaxaJuros: number,
    userId: number,
  ) {
    // Buscar empréstimo existente
    const emprestimo = await this.prisma.emprestimo.findUnique({
      where: { id: emprestimoId },
      include: { pagamentos: true },
    });

    if (!emprestimo) throw new NotFoundException('Empréstimo não encontrado.');

    // ✅ Verificar se pode renovar usando helper
    if (!podeRenovar(emprestimo.status)) {
      throw new BadRequestException('Este empréstimo não pode ser renovado.');
    }

    // Calcular valor em falta
    const valorJurosAntigo =
      emprestimo.valorPrincipal * (emprestimo.jurosPercent / 100);
    const totalAntigo = emprestimo.valorPrincipal + valorJurosAntigo;
    const totalPago = emprestimo.pagamentos.reduce(
      (acc, p) => acc + p.valorPago,
      0,
    );
    const saldo = Math.max(totalAntigo - totalPago, 0);

    // Atualizar empréstimo antigo como RENOVADO
    await this.prisma.emprestimo.update({
      where: { id: emprestimo.id },
      data: { status: EmprestimoStatus.RENOVADO },
    });

    // Criar novo empréstimo
    const novoEmprestimo = await this.prisma.emprestimo.create({
      data: {
        valorPrincipal: saldo,
        jurosPercent: novaTaxaJuros,
        dataEmprestimo: new Date(),
        dataVencimento: novaDataVencimento,
        status: EmprestimoStatus.ATIVO,
        emprestimoOrigemId: emprestimo.id,
        clienteId: emprestimo.clienteId,
        empresaId: emprestimo.empresaId,
        userId,
      },
      include: { pagamentos: true },
    });

    return this.calcularValores(novoEmprestimo);
  }
}
