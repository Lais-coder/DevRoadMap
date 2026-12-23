import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateStudySessionDto } from './dto/create-study-session.dto';

@Injectable()
export class StudySessionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.studySession.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
    });
  }

  /** O app pode reenviar a mesma sessão se a resposta se perder. */
  create(userId: string, dto: CreateStudySessionDto) {
    const startedAt = new Date(dto.startedAt);
    return this.prisma.studySession.upsert({
      where: { userId_startedAt: { userId, startedAt } },
      update: {},
      create: {
        userId,
        track: dto.track,
        date: dto.date,
        startedAt,
        durationSeconds: dto.durationSeconds,
      },
    });
  }

  async delete(userId: string, id: string) {
    const { count } = await this.prisma.studySession.deleteMany({
      where: { id, userId },
    });
    if (count === 0) {
      throw new NotFoundException('Sessão de estudo não encontrada.');
    }
    return { deleted: true, id };
  }
}
