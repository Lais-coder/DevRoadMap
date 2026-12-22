import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StudyTaskStatus, StudyTrack } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { IsStudyLink } from '../../common/is-study-link.decorator';

export class CreateTaskDto {
  @ApiProperty({ example: 'Revisar funções quadráticas' })
  @IsString()
  @IsNotEmpty({ message: 'Informe o título da atividade.' })
  @MaxLength(160, { message: 'O título deve ter no máximo 160 caracteres.' })
  title: string;

  @ApiProperty({ example: '2026-12-10' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'A data deve estar no formato YYYY-MM-DD.',
  })
  date: string;

  @ApiProperty({ example: '09:00' })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'O horário inicial deve estar no formato HH:mm.',
  })
  startTime: string;

  @ApiProperty({ example: 45, minimum: 1, maximum: 1440 })
  @IsInt({ message: 'A duração deve ser um número inteiro de minutos.' })
  @Min(1, { message: 'A duração mínima é de 1 minuto.' })
  @Max(1440, { message: 'A duração máxima é de 1440 minutos.' })
  durationMinutes: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 'https://developer.mozilla.org/' })
  @IsOptional()
  @IsStudyLink()
  studyLink?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  subjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  topicId?: string;

  /** `null` remove o foco: vale o da disciplina. */
  @ApiPropertyOptional({ enum: StudyTrack, nullable: true })
  @IsOptional()
  @IsEnum(StudyTrack, {
    message: 'Foco inválido. Use: uece, concurso, enem ou ingles.',
  })
  track?: StudyTrack | null;

  @ApiPropertyOptional({ enum: StudyTaskStatus, default: StudyTaskStatus.todo })
  @IsOptional()
  @IsEnum(StudyTaskStatus)
  status?: StudyTaskStatus;
}
