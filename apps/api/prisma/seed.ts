/**
 * Cria o primeiro administrador a partir de ADMIN_NAME, ADMIN_EMAIL e
 * ADMIN_PASSWORD (do .env). É idempotente: se o e-mail já existir, não duplica.
 *
 * Uso: npm run prisma:seed
 */
import { PrismaClient, UserRole } from '@prisma/client';

import { hashPassword, normalizeEmail } from '../src/auth/credentials';

const prisma = new PrismaClient();

function readRequiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Defina ${name} no apps/api/.env antes de rodar o seed.`);
  }
  return value;
}

async function main() {
  const name = readRequiredEnv('ADMIN_NAME');
  const email = normalizeEmail(readRequiredEnv('ADMIN_EMAIL'));
  const password = readRequiredEnv('ADMIN_PASSWORD');

  if (password.length < 8 || password.length > 128) {
    throw new Error('ADMIN_PASSWORD deve ter de 8 a 128 caracteres.');
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  if (existing) {
    if (existing.role !== UserRole.admin) {
      // Não promove um usuário comum: não existe promoção a admin.
      throw new Error(
        `O e-mail ${email} já pertence a um usuário comum. Use outro ADMIN_EMAIL.`,
      );
    }
    console.log(`Admin ${email} já existe. Nada a fazer.`);
    return;
  }

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: UserRole.admin,
    },
  });
  console.log(`Admin ${email} criado.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
