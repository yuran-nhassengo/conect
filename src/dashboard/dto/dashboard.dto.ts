export class DashboardDTO {
  totalClientes: number;
  totalEmprestimos: number;
  totalClientesAtivos: number;
  totalEmprestado: number;
  totalJurosMes: number;
  emprestimosAtrasados: number;
  clientesRecentes: {
    id: number;
    nome: string;
    email: string;
    status: string;
  }[];
}
