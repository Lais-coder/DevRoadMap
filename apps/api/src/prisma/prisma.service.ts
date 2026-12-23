import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * O Neon dorme após 5 minutos sem uso e fecha as conexões abertas; a próxima
 * consulta por uma delas falharia. Por isso, as paradas há 4 minutos são
 * trocadas. O tempo maior para conectar cobre o banco acordando.
 */
function withConnectionLimits(databaseUrl: string) {
  const url = new URL(databaseUrl);
  const defaults = {
    max_idle_connection_lifetime: '240',
    connect_timeout: '15',
  };
  for (const [name, value] of Object.entries(defaults)) {
    if (!url.searchParams.has(name)) url.searchParams.set(name, value);
  }
  return url.toString();
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    super({
      datasourceUrl: databaseUrl && withConnectionLimits(databaseUrl),
      // O padrão (2 s) derruba transações que só esperavam uma conexão livre.
      transactionOptions: { maxWait: 10_000 },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
