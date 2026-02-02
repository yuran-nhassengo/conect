import { EmprestimoStatus } from '@prisma/client';

// Status que podem ser renovados
export const STATUS_RENOVAVEIS: EmprestimoStatus[] = [
  EmprestimoStatus.ATIVO,
  EmprestimoStatus.ATRASADO,
];

// Função para checar se um empréstimo pode ser renovado
export function podeRenovar(status: EmprestimoStatus): boolean {
  return STATUS_RENOVAVEIS.includes(status);
}
