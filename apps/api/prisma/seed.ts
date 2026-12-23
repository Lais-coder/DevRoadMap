/**
 * Cria o primeiro administrador a partir de ADMIN_NAME, ADMIN_EMAIL e
 * ADMIN_PASSWORD (do .env). Se já houver um admin, não faz nada: roda em toda
 * publicação, e o e-mail do admin pode ter mudado desde a primeira.
 *
 * Uso: npm run prisma:seed
 */
import { PrismaClient, UserRole } from '@prisma/client';

import { hashPassword, normalizeEmail } from '../src/auth/credentials';

const prisma = new PrismaClient();

function readRequiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Defina ${name} (no apps/api/.env ou na hospedagem) antes de rodar o seed.`,
    );
  }
  return value;
}

async function main() {
  const admins = await prisma.user.count({ where: { role: UserRole.admin } });
  if (admins > 0) {
    console.log('Já existe um administrador. Nada a fazer.');
    return;
  }

  const name = readRequiredEnv('ADMIN_NAME');
  const email = normalizeEmail(readRequiredEnv('ADMIN_EMAIL'));
  const password = readRequiredEnv('ADMIN_PASSWORD');

  if (password.length < 8 || password.length > 128) {
    throw new Error('ADMIN_PASSWORD deve ter de 8 a 128 caracteres.');
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    // Não promove um usuário comum: não existe promoção a admin.
    throw new Error(
      `O e-mail ${email} já pertence a um usuário comum. Use outro ADMIN_EMAIL.`,
    );
  }

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: UserRole.admin,
    },
  });
  console.log('Administrador criado.');
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
