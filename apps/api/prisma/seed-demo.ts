/**
 * Cria (ou recria) o usuário de demonstração com os dados de exemplo do app.
 * Só roda em banco local e só mexe no usuário demo@example.com.
 *
 * Uso: npm run prisma:seed:demo
 * A senha vem de DEMO_PASSWORD; sem ela, uma nova é gerada e mostrada.
 */
import { randomBytes } from 'node:crypto';

import { PrismaClient, UserRole } from '@prisma/client';

import { buildDemoData } from '../../mobile/src/features/demo/demoData';
import { hashPassword } from '../src/auth/credentials';

const DEMO_EMAIL = 'demo@example.com';

function assertLocalDatabase() {
  const host = new URL(process.env.DATABASE_URL ?? '').hostname;
  if (host !== 'localhost' && host !== '127.0.0.1') {
    throw new Error('O seed de demonstração só pode rodar em banco local.');
  }
}

const prisma = new PrismaClient();

async function main() {
  assertLocalDatabase();
  const password =
    process.env.DEMO_PASSWORD?.trim() || randomBytes(9).toString('base64url');
  if (password.length < 8 || password.length > 128) {
    throw new Error('DEMO_PASSWORD deve ter de 8 a 128 caracteres.');
  }
  const passwordHash = await hashPassword(password);
  const demo = buildDemoData(new Date());

  await prisma.$transaction(async (tx) => {
    // Excluir o usuário apaga os dados dele em cascata.
    await tx.user.deleteMany({
      where: { email: DEMO_EMAIL, role: UserRole.user },
    });
    const { id: userId } = await tx.user.create({
      data: {
        name: 'Estudante Demonstração',
        email: DEMO_EMAIL,
        passwordHash,
        settings: { create: {} },
      },
    });
    const own = <T extends object>(items: T[]) =>
      items.map((item) => ({ ...item, userId }));

    await tx.subject.createMany({ data: own(demo.subjects) });
    await tx.topic.createMany({ data: own(demo.topics) });
    await tx.studyTask.createMany({ data: own(demo.tasks) });
    await tx.essay.createMany({ data: own(demo.essays) });
    await tx.errorQuestion.createMany({
      data: own(demo.questions.map(({ reviews: _reviews, ...item }) => item)),
    });
    await tx.errorReview.createMany({
      data: demo.questions.flatMap((question) =>
        // O banco gera o id: o local só é único dentro da questão.
        question.reviews.map(({ id: _id, ...review }) => ({
          ...review,
          userId,
          questionId: question.id,
        })),
      ),
    });
    await tx.monthlyGoal.createMany({ data: own(demo.goals) });
  });

  console.log(`Usuário de demonstração: ${DEMO_EMAIL}`);
  console.log(`Senha: ${password}`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
