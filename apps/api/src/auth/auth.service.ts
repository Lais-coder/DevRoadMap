import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { UserRole } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import {
  ACCOUNT_DISABLED_MESSAGE,
  normalizeEmail,
  UNKNOWN_USER_HASH,
  verifyPassword,
} from './credentials';
import { LoginDto } from './dto/login.dto';
import {
  LoginAttemptsService,
  tooManyAttempts,
} from './login-attempts.service';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly loginAttempts: LoginAttemptsService,
  ) {}

  private async signToken(user: {
    id: string;
    email: string;
    role: UserRole;
    tokenVersion: number;
  }) {
    return this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      ver: user.tokenVersion,
    });
  }

  async login(dto: LoginDto, ip: string) {
    const email = normalizeEmail(dto.email);
    const reserved = await this.loginAttempts.reserve(email, ip);

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        ...publicUserSelect,
        passwordHash: true,
        isActive: true,
        tokenVersion: true,
      },
    });

    // Sem conta, confere um hash qualquer: o tempo de resposta não pode
    // revelar quais e-mails existem.
    const isPasswordValid = await verifyPassword(
      dto.password,
      user?.passwordHash ?? UNKNOWN_USER_HASH,
    );
    if (!user || !isPasswordValid) {
      const { remaining, expiresAt } = reserved;
      if (remaining === 0) throw tooManyAttempts(expiresAt);
      throw new UnauthorizedException(
        remaining <= 2
          ? `E-mail ou senha inválidos. ${remaining === 1 ? 'Resta 1 tentativa' : `Restam ${remaining} tentativas`}.`
          : 'E-mail ou senha inválidos.',
      );
    }
    await this.loginAttempts.release(reserved);

    // Só revela que a conta está desativada para quem acertou a senha.
    if (!user.isActive) {
      throw new ForbiddenException(ACCOUNT_DISABLED_MESSAGE);
    }

    const accessToken = await this.signToken(user);
    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: publicUserSelect,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return user;
  }
}
