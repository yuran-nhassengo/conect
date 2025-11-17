import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DashboardDTO } from './dto/dashboard.dto';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(empresaId: number): Promise<DashboardDTO> {
    const agora = new Date();

    const totalClientes = await this.prisma.cliente.count({
      where: { empresaId },
    });

    // Total de clientes ativos (tem pelo menos um empréstimo com pagamentos dentro do prazo)
    const totalClientesAtivos = await this.prisma.cliente.count({
      where: {
        empresaId,
        emprestimos: {
          some: {
            pagamentos: {
              some: {
                dataPagamento: { gte: agora }, // ainda dentro do prazo
              },
            },
          },
        },
      },
    });

    const totalEmprestimos = await this.prisma.emprestimo.count({
      where: { empresaId },
    });

    const totalEmprestadoResult = await this.prisma.emprestimo.aggregate({
      _sum: { valorPrincipal: true },
      where: { empresaId },
    });
    const totalEmprestado = totalEmprestadoResult._sum.valorPrincipal || 0;

    const emprestimosAtrasados = await this.prisma.emprestimo.count({
      where: { empresaId, status: 'ATRASADO' },
    });

    const primeiroDia = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0);

    const totalJurosMes = await this.prisma.pagamento.aggregate({
      _sum: { valorPago: true },
      where: {
        tipo: 'JUROS',
        dataPagamento: { gte: primeiroDia, lte: ultimoDia },
        emprestimo: { empresaId },
      },
    });

    const clientesRecentes = await this.prisma.cliente.findMany({
      where: { empresaId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        nome: true,
        email: true,
        emprestimos: { select: { status: true } },
      },
    });

    return {
      totalClientes,
      totalClientesAtivos,
      totalEmprestimos,
      totalEmprestado,
      emprestimosAtrasados,
      totalJurosMes: totalJurosMes._sum.valorPago || 0,
      clientesRecentes: clientesRecentes.map((c) => ({
        id: c.id,
        nome: c.nome,
        email: c.email ?? '',
        status: c.emprestimos.length
          ? c.emprestimos[c.emprestimos.length - 1].status
          : 'N/A',
      })),
    };
  }
}
