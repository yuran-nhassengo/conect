-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Emprestimo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "valorPrincipal" REAL NOT NULL,
    "jurosPercent" REAL NOT NULL,
    "dataEmprestimo" DATETIME NOT NULL,
    "dataVencimento" DATETIME NOT NULL,
    "bemPenhorado" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "emprestimoOrigemId" INTEGER,
    "empresaId" INTEGER NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Emprestimo_emprestimoOrigemId_fkey" FOREIGN KEY ("emprestimoOrigemId") REFERENCES "Emprestimo" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Emprestimo_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Emprestimo_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Emprestimo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Emprestimo" ("bemPenhorado", "clienteId", "createdAt", "dataEmprestimo", "dataVencimento", "empresaId", "id", "jurosPercent", "status", "updatedAt", "userId", "valorPrincipal") SELECT "bemPenhorado", "clienteId", "createdAt", "dataEmprestimo", "dataVencimento", "empresaId", "id", "jurosPercent", "status", "updatedAt", "userId", "valorPrincipal" FROM "Emprestimo";
DROP TABLE "Emprestimo";
ALTER TABLE "new_Emprestimo" RENAME TO "Emprestimo";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
