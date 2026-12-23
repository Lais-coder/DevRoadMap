import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSavedLinkDto } from './dto/create-saved-link.dto';
import { UpdateSavedLinkDto } from './dto/update-saved-link.dto';

@Injectable()
export class SavedLinksService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertLinkOwnership(userId: string, id: string) {
    const link = await this.prisma.savedLink.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!link) throw new NotFoundException('Link não encontrado.');
  }

  findAll(userId: string) {
    return this.prisma.savedLink.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(userId: string, dto: CreateSavedLinkDto) {
    return this.prisma.savedLink.create({
      data: {
        userId,
        track: dto.track,
        title: dto.title.trim(),
        url: dto.url,
        note: dto.note?.trim() || null,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateSavedLinkDto) {
    await this.assertLinkOwnership(userId, id);
    // No Prisma, `undefined` mantém o valor e `null` limpa o campo.
    return this.prisma.savedLink.update({
      where: { id },
      data: {
        track: dto.track,
        title: dto.title?.trim(),
        url: dto.url,
        note: dto.note === undefined ? undefined : dto.note?.trim() || null,
      },
    });
  }

  async delete(userId: string, id: string) {
    await this.assertLinkOwnership(userId, id);
    await this.prisma.savedLink.delete({ where: { id } });
    return { deleted: true, id };
  }
}
