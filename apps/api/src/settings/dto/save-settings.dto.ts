import { ApiProperty } from '@nestjs/swagger';
import { BackdropBlurLevel, ThemeMode } from '@prisma/client';
import { IsBoolean, IsEnum, Matches } from 'class-validator';

/** O catálogo de temas é do app: aqui só o formato do id é conferido. */
const THEME_ID = /^[a-z0-9-]{1,40}$/;

export class SaveSettingsDto {
  @ApiProperty({ enum: ThemeMode })
  @IsEnum(ThemeMode, { message: 'Escolha um modo de aparência válido.' })
  mode: ThemeMode;

  @ApiProperty({ example: 'devroadmap-dark' })
  @Matches(THEME_ID, { message: 'Tema escuro inválido.' })
  darkThemeId: string;

  @ApiProperty({ example: 'devroadmap-light' })
  @Matches(THEME_ID, { message: 'Tema claro inválido.' })
  lightThemeId: string;

  @ApiProperty({ enum: BackdropBlurLevel })
  @IsEnum(BackdropBlurLevel, { message: 'Nível de desfoque inválido.' })
  backdropBlur: BackdropBlurLevel;

  @ApiProperty()
  @IsBoolean({ message: 'O brilho ambiente deve ser ligado ou desligado.' })
  ambientGlow: boolean;
}
