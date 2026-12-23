import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('live')
  @ApiOperation({
    summary: 'Diz só se a API está no ar',
    description:
      'Usada pela hospedagem a cada poucos segundos. Não consulta o banco, para ele poder dormir.',
  })
  live() {
    return { status: 'ok' };
  }

  @Get()
  @ApiOperation({ summary: 'Verifica status da API e conexão com o banco' })
  async check() {
    let database: 'connected' | 'disconnected' = 'disconnected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      database = 'disconnected';
    }

    return {
      status: database === 'connected' ? 'ok' : 'degraded',
      database,
      timestamp: new Date().toISOString(),
    };
  }
}
