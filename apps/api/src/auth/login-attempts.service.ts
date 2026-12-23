import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { isIPv6 } from 'node:net';

import { PrismaService } from '../prisma/prisma.service';

const WINDOW_MINUTES = 15;
/** Mesmo e-mail na mesma rede: quem esqueceu a senha ou tenta adivinhar. */
const MAX_PER_EMAIL_AND_IP = 5;
/** Mesma rede com vários e-mails. */
const MAX_PER_IP = 30;
/** Mesmo e-mail em várias redes. Alto, para não travar fácil o dono da conta. */
const MAX_PER_EMAIL = 50;

interface Attempt {
  key: string;
  email: string | null;
  max: number;
}

export interface ReservedLogin {
  attempts: Attempt[];
  /** Quantos erros ainda cabem depois deste. */
  remaining: number;
  expiresAt: Date;
}

/**
 * Limita os erros de login. A tentativa é contada antes de conferir a senha e
 * devolvida no acerto; assim, pedidos simultâneos não passam do limite.
 */
@Injectable()
export class LoginAttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  async reserve(email: string, ip: string): Promise<ReservedLogin> {
    const network = toNetwork(ip);
    // A dupla vem primeiro: já bloqueada, ela não gasta os outros limites, e
    // uma única rede não consegue travar a conta para as demais.
    const attempts: Attempt[] = [
      { key: `email-ip:${email}|${network}`, email, max: MAX_PER_EMAIL_AND_IP },
      { key: `ip:${network}`, email: null, max: MAX_PER_IP },
      { key: `email:${email}`, email, max: MAX_PER_EMAIL },
    ];

    let remaining = Infinity;
    let expiresAt = new Date();
    for (const attempt of attempts) {
      const current = await this.increment(attempt);
      if (current.count > attempt.max) throw tooManyAttempts(current.expiresAt);
      const left = attempt.max - current.count;
      if (left < remaining) {
        remaining = left;
        expiresAt = current.expiresAt;
      }
    }
    return { attempts, remaining, expiresAt };
  }

  /** Senha certa: zera a dupla e devolve a tentativa aos outros limites. */
  async release({ attempts }: ReservedLogin) {
    const [pair, ...others] = attempts;
    await this.prisma.loginAttempt.deleteMany({ where: { key: pair.key } });
    for (const { key } of others) {
      await this.prisma.loginAttempt.updateMany({
        where: { key, count: { gt: 0 } },
        data: { count: { decrement: 1 } },
      });
    }
    // Aproveita para limpar o que venceu, sem disputar linhas em uso.
    await this.prisma.$executeRaw`
      DELETE FROM "login_attempts" WHERE "key" IN (
        SELECT "key" FROM "login_attempts"
        WHERE "expiresAt" <= now() FOR UPDATE SKIP LOCKED
      )`;
  }

  /** Senha redefinida pelo admin: a pessoa pode entrar sem esperar. */
  async clear(email: string) {
    await this.prisma.loginAttempt.deleteMany({ where: { email } });
  }

  /** Soma em um só comando, para duas requisições não lerem o mesmo valor. */
  private async increment({ key, email }: Attempt) {
    const [row] = await this.prisma.$queryRaw<
      { count: number; expiresAt: Date }[]
    >`
      INSERT INTO "login_attempts" AS a ("key", "email", "count", "expiresAt")
      VALUES (${key}, ${email}, 1, now() + make_interval(mins => ${WINDOW_MINUTES}::int))
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN a."expiresAt" <= now() THEN 1 ELSE a."count" + 1 END,
        "expiresAt" = CASE WHEN a."expiresAt" <= now() THEN EXCLUDED."expiresAt" ELSE a."expiresAt" END
      RETURNING "count", "expiresAt"`;
    return row;
  }
}

export function tooManyAttempts(expiresAt: Date) {
  const minutes = Math.max(
    1,
    Math.ceil((expiresAt.getTime() - Date.now()) / 60_000),
  );
  return new HttpException(
    `Muitas tentativas de login. Tente novamente em ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`,
    HttpStatus.TOO_MANY_REQUESTS,
  );
}

/** Em IPv6, uma mesma conexão tem muitos endereços: vale o prefixo /64. */
export function toNetwork(ip: string) {
  const address = ip.replace(/^::ffff:(?=\d+\.)/i, '').split('%')[0];
  if (!isIPv6(address)) return address;
  const [head, tail] = address.split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const zeros = Array<string>(Math.max(0, 8 - start.length - end.length)).fill(
    '0',
  );
  const groups = tail === undefined ? start : [...start, ...zeros, ...end];
  return groups
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(':');
}
