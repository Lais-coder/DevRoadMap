import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { SaveSettingsDto } from './dto/save-settings.dto';

const SETTINGS_SELECT = {
  mode: true,
  darkThemeId: true,
  lightThemeId: true,
  backdropBlur: true,
  ambientGlow: true,
  savedAt: true,
} satisfies Prisma.UserSettingsSelect;

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `savedAt` nulo: a pessoa ainda não escolheu, os valores são só o padrão. */
  async find(userId: string) {
    const settings = await this.prisma.userSettings.findUnique({
      where: { userId },
      select: SETTINGS_SELECT,
    });
    return settings ?? { savedAt: null };
  }

  save(userId: string, dto: SaveSettingsDto) {
    const data = {
      mode: dto.mode,
      darkThemeId: dto.darkThemeId,
      lightThemeId: dto.lightThemeId,
      backdropBlur: dto.backdropBlur,
      ambientGlow: dto.ambientGlow,
      savedAt: new Date(),
    };
    return this.prisma.userSettings.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
      select: SETTINGS_SELECT,
    });
  }
}
