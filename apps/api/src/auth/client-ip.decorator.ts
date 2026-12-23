import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { isIP } from 'node:net';

/**
 * IP de quem acessa. Atrás de um proxy, ele vem no cabeçalho indicado em
 * CLIENT_IP_HEADER. Use só um cabeçalho que o proxy não deixe o cliente
 * enviar; sem a variável, vale o IP da conexão.
 */
export const ClientIp = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const header = process.env.CLIENT_IP_HEADER?.trim();
    const value = header ? request.get(header)?.trim() : undefined;
    return value && isIP(value) ? value : (request.ip ?? '');
  },
);
