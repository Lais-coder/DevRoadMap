import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateEssayDto } from './dto/create-essay.dto';
import { UpdateEssayDto } from './dto/update-essay.dto';

@Injectable()
export class EssaysService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertEssayOwnership(userId: string, id: string) {
    const essay = await this.prisma.essay.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!essay) throw new NotFoundException('Redação não encontrada.');
  }

  findAll(userId: string) {
    return this.prisma.essay.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(userId: string, dto: CreateEssayDto) {
    return this.prisma.essay.create({
      data: {
        userId,
        theme: dto.theme.trim(),
        area: dto.area,
        track: dto.track,
        status: dto.status,
        score: dto.score,
        feedback: dto.feedback?.trim() || null,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateEssayDto) {
    await this.assertEssayOwnership(userId, id);
    // No Prisma, `undefined` mantém o valor e `null` limpa o campo.
    return this.prisma.essay.update({
      where: { id },
      data: {
        theme: dto.theme?.trim(),
        area: dto.area,
        track: dto.track,
        status: dto.status,
        score: dto.score,
        feedback:
          dto.feedback === undefined ? undefined : dto.feedback?.trim() || null,
      },
    });
  }

  async delete(userId: string, id: string) {
    await this.assertEssayOwnership(userId, id);
    await this.prisma.essay.delete({ where: { id } });
    return { deleted: true, id };
  }
}
