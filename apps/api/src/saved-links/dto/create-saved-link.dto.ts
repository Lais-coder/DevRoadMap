import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StudyTrack } from '@prisma/client';
import {
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

import { IsStudyLink } from '../../common/is-study-link.decorator';

export class CreateSavedLinkDto {
  @ApiProperty({ enum: StudyTrack })
  @IsEnum(StudyTrack, { message: 'Escolha o foco de estudo do link.' })
  track: StudyTrack;

  @ApiProperty({ example: 'Prova do ENEM 2025, 1º dia' })
  @IsString({ message: 'Informe o nome do link.' })
  @Matches(/\S/, { message: 'Informe o nome do link.' })
  @MaxLength(200, { message: 'O nome deve ter no máximo 200 caracteres.' })
  title: string;

  @ApiProperty({ example: 'https://www.gov.br/inep' })
  @IsStudyLink()
  url: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message: 'A observação deve ter no máximo 500 caracteres.',
  })
  note?: string | null;
}
