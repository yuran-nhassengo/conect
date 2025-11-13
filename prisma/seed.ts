import {
  PrismaClient,
  Role,
  EmprestimoStatus,
  PagamentoTipo,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

// Inicializa o Prisma Client
const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando o seed com a nova estrutura...');

  // 1. Criptografar uma senha padrão
  const defaultPassword = await bcrypt.hash('123456', 10);

  // 2. Criar uma empresa
  const empresa1 = await prisma.empresa.create({
    data: {
      nome: 'Empresa FinTech Exemplo',
      slogan: 'Seu crédito rápido',
      contacto: '912345678',
      endereco: 'Rua Exemplo, 123, Maputo',
    },
  });
  console.log(`Empresa criada: ${empresa1.nome} (ID: ${empresa1.id})`);

  // 3. Criar usuários
  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin Geral',
      email: 'admin@sistema.com',
      password: defaultPassword,
      role: Role.ADMIN,
      // Sem empresaId, pois é admin geral
    },
  });
  console.log(`Usuário criado: ${adminUser.name}`);

  const donoUser = await prisma.user.create({
    data: {
      name: 'Dono da Empresa',
      email: 'dono@empresa.com',
      password: defaultPassword,
      role: Role.EMPRESA_DONO,
      empresaId: empresa1.id, // Conecta à empresa1
    },
  });
  console.log(`Usuário criado: ${donoUser.name}`);

  const funcUser = await prisma.user.create({
    data: {
      name: 'Funcionário Padrão',
      email: 'func@empresa.com',
      password: defaultPassword,
      role: Role.FUNCIONARIO,
      empresaId: empresa1.id, // Conecta à empresa1
    },
  });
  console.log(`Usuário criado: ${funcUser.name}`);

  // 4. Criar um cliente (somente dados pessoais)
  const cliente1 = await prisma.cliente.create({
    data: {
      bi: '123456789BI',
      nome: 'Cliente Exemplo Um',
      contacto: '987654321',
      email: 'cliente1@gmail.com',
      empresaId: empresa1.id, // Cliente da empresa1
    },
  });
  console.log(`Cliente criado: ${cliente1.nome}`);

  // 5. Criar um empréstimo PARA esse cliente (NOVA LÓGICA)
  const emprestimo1 = await prisma.emprestimo.create({
    data: {
      valorPrincipal: 50000,
      jurosPercent: 30,
      dataEmprestimo: new Date('2025-01-10T00:00:00Z'),
      dataVencimento: new Date('2025-02-10T00:00:00Z'),
      bemPenhorado: 'Laptop HP',
      status: EmprestimoStatus.ATIVO, // <-- CORRIGIDO (de 'ativo' para ATIVO)
      clienteId: cliente1.id, // <-- Ligado ao cliente
      empresaId: empresa1.id, // <-- Ligado à empresa
      userId: funcUser.id, // <-- Ligado ao funcionário que registou
    },
  });
  console.log(
    `Empréstimo criado: ${emprestimo1.id} para o cliente ${cliente1.nome}`,
  );

  // 6. (Opcional) Criar um pagamento para esse empréstimo
  const pagamento1 = await prisma.pagamento.create({
    data: {
      valorPago: 15000, // Ex: Pagou só os juros (30% de 50000 = 15000)
      dataPagamento: new Date('2025-02-09T00:00:00Z'),
      tipo: PagamentoTipo.JUROS, // <-- CORRIGIDO (de 'Juros' para JUROS)
      emprestimoId: emprestimo1.id, // <-- Ligado ao empréstimo
      registadoPorUserId: funcUser.id, // <-- Ligado ao funcionário
    },
  });
  console.log(`Pagamento registado: ${pagamento1.id}`);

  console.log('Seed finalizado com sucesso!');
}

// Executa a função main e desliga o Prisma Client
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
