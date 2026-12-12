import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Mantém os erros do JwtStrategy (ex.: conta desativada) e troca o
  // "Unauthorized" padrão do Passport por uma mensagem em português.
  handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
    if (err) {
      throw err;
    }
    if (!user) {
      throw new UnauthorizedException(
        'Sessão expirada ou inválida. Faça login novamente.',
      );
    }
    return user;
  }
}
