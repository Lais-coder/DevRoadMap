import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';

import { hashPassword, normalizeEmail } from '../auth/credentials';
import { LoginAttemptsService } from '../auth/login-attempts.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const EMAIL_TAKEN_MESSAGE = 'Já existe uma conta cadastrada com este e-mail.';

/** Campos devolvidos ao admin. Nunca inclui `passwordHash`. */
const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

/**
 * Gestão de usuários comuns. Todas as operações atuam só em `role = user`:
 * um id de admin responde 404, o que impede o admin de se excluir, se
 * desativar ou mexer em outro admin.
 */
@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly loginAttempts: LoginAttemptsService,
  ) {}

  private async assertManagedUser(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, role: UserRole.user },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }
  }

  private async assertEmailAvailable(email: string, ignoreUserId?: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing && existing.id !== ignoreUserId) {
      throw new ConflictException(EMAIL_TAKEN_MESSAGE);
    }
  }

  /** Converte a violação de unicidade (corrida entre requisições) em 409. */
  private rethrowEmailConflict(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(EMAIL_TAKEN_MESSAGE);
    }
    throw error;
  }

  findAll() {
    return this.prisma.user.findMany({
      where: { role: UserRole.user },
      select: adminUserSelect,
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateUserDto) {
    const email = normalizeEmail(dto.email);
    await this.assertEmailAvailable(email);

    const passwordHash = await hashPassword(dto.password);

    try {
      return await this.prisma.user.create({
        data: {
          name: dto.name.trim(),
          email,
          passwordHash,
          role: UserRole.user,
          settings: { create: {} },
        },
        select: adminUserSelect,
      });
    } catch (error) {
      this.rethrowEmailConflict(error);
    }
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.assertManagedUser(id);

    const email =
      dto.email !== undefined ? normalizeEmail(dto.email) : undefined;
    if (email) {
      await this.assertEmailAvailable(email, id);
    }

    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(email ? { email } : {}),
        },
        select: adminUserSelect,
      });
    } catch (error) {
      this.rethrowEmailConflict(error);
    }
  }

  /** Troca a senha e encerra as sessões abertas com a antiga. */
  async resetPassword(id: string, password: string) {
    await this.assertManagedUser(id);
    const passwordHash = await hashPassword(password);

    const { email } = await this.prisma.user.update({
      where: { id },
      data: { passwordHash, tokenVersion: { increment: 1 } },
      select: { email: true },
    });
    await this.loginAttempts.clear(email);
    return { id, passwordReset: true };
  }

  async setStatus(id: string, isActive: boolean) {
    await this.assertManagedUser(id);

    return this.prisma.user.update({
      where: { id },
      data: { isActive },
      select: adminUserSelect,
    });
  }

  /** Exclui o usuário e, por cascade, todos os dados de estudo dele. */
  async delete(id: string) {
    await this.assertManagedUser(id);
    await this.prisma.user.delete({ where: { id } });
    return { deleted: true, id };
  }
}
