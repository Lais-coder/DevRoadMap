import { ApiProperty } from '@nestjs/swagger';
import { StudyTrack } from '@prisma/client';
import { IsEnum, IsInt, IsISO8601, Matches, Max, Min } from 'class-validator';

export class CreateStudySessionDto {
  @ApiProperty({ enum: StudyTrack })
  @IsEnum(StudyTrack, { message: 'Escolha o foco de estudo da sessão.' })
  track: StudyTrack;

  /** Dia do início no fuso do aparelho. */
  @ApiProperty({ example: '2026-12-22' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'A data deve estar no formato YYYY-MM-DD.',
  })
  date: string;

  @ApiProperty({ example: '2026-12-22T13:00:00.000Z' })
  @IsISO8601({ strict: true }, { message: 'Início da sessão inválido.' })
  startedAt: string;

  /** Tempo estudado, sem as pausas. */
  @ApiProperty({ minimum: 1, maximum: 86400 })
  @IsInt({ message: 'O tempo deve ser um número inteiro de segundos.' })
  @Min(1, { message: 'O tempo deve ser de pelo menos 1 segundo.' })
  @Max(86400, { message: 'Uma sessão pode ter no máximo 24 horas.' })
  durationSeconds: number;
}
