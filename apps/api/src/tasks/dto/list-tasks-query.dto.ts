import { ApiPropertyOptional } from '@nestjs/swagger';
import { StudyTaskStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class ListTasksQueryDto {
  @ApiPropertyOptional({ example: '2026-12-10' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'A data deve estar no formato YYYY-MM-DD.',
  })
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Informe o id da disciplina.' })
  subjectId?: string;

  @ApiPropertyOptional({ enum: StudyTaskStatus })
  @IsOptional()
  @IsEnum(StudyTaskStatus, {
    message: 'Status inválido. Use: todo, doing ou done.',
  })
  status?: StudyTaskStatus;
}
