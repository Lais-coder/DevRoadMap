import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { PrismaService } from '../prisma/prisma.service';
import { ACCOUNT_DISABLED_MESSAGE } from './credentials';
import type { AuthenticatedUser } from './current-user.decorator';

interface JwtPayload {
  sub: string;
  email: string;
  /** Ausente nos tokens criados antes de existir a versão, que valem como 0. */
  ver?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload.sub) {
      throw new UnauthorizedException('Token inválido.');
    }

    // Consulta o banco a cada requisição para que desativar ou excluir um
    // usuário tenha efeito imediato, mesmo com um token ainda válido.
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        tokenVersion: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Sessão inválida ou usuário removido.');
    }

    if (!user.isActive) {
      throw new ForbiddenException(ACCOUNT_DISABLED_MESSAGE);
    }

    if ((payload.ver ?? 0) !== user.tokenVersion) {
      throw new UnauthorizedException(
        'Sua senha foi redefinida. Entre com a nova senha.',
      );
    }

    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
