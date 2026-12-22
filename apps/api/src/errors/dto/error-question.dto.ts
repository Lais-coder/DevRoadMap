import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  ErrorCategory,
  ErrorKind,
  ReviewResult,
  StudyTrack,
} from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

import { IsStudyLink } from '../../common/is-study-link.decorator';

const TRACK_MESSAGE = 'Foco inválido. Use: uece, concurso, enem ou ingles.';
const NOTES_MESSAGE = 'Cada anotação deve ter no máximo 4000 caracteres.';

/** Campos do registro que também podem ser editados. */
class QuestionFieldsDto {
  @ApiProperty({ example: 'Vértice da parábola em lucro máximo' })
  @IsString()
  @IsNotEmpty({ message: 'Informe a questão ou o resumo do erro.' })
  @MaxLength(200, { message: 'O resumo deve ter no máximo 200 caracteres.' })
  title: string;

  @ApiProperty({ enum: ErrorKind })
  @IsEnum(ErrorKind, { message: 'Informe o que aconteceu na questão.' })
  kind: ErrorKind;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'A prova deve ter no máximo 100 caracteres.' })
  source?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  subjectId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  topicId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'O conteúdo deve ter no máximo 100 caracteres.' })
  contentLabel?: string | null;

  @ApiPropertyOptional({ enum: ErrorCategory, nullable: true })
  @IsOptional()
  @IsEnum(ErrorCategory, { message: 'Motivo do erro inválido.' })
  category?: ErrorCategory | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsStudyLink()
  studyLink?: string | null;
}

export class CreateErrorQuestionDto extends QuestionFieldsDto {
  @ApiProperty({ enum: StudyTrack })
  @IsEnum(StudyTrack, { message: 'Escolha o foco de estudo da questão.' })
  track: StudyTrack;
}

export class UpdateErrorQuestionDto extends PartialType(QuestionFieldsDto) {
  /** `null` remove o foco: valem os da disciplina. */
  @ApiPropertyOptional({ enum: StudyTrack, nullable: true })
  @IsOptional()
  @IsEnum(StudyTrack, { message: TRACK_MESSAGE })
  track?: StudyTrack | null;
}

export class MasteryDto {
  @ApiProperty()
  @IsBoolean()
  canExplain: boolean;

  @ApiProperty()
  @IsBoolean()
  solvesSimilar: boolean;
}

export class RecordReviewDto extends MasteryDto {
  @ApiProperty({ enum: ReviewResult })
  @IsEnum(ReviewResult, { message: 'Resultado inválido. Use: success ou fail.' })
  result: ReviewResult;

  /** Dia no fuso do aparelho. */
  @ApiProperty({ example: '2026-12-22' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'A data deve estar no formato YYYY-MM-DD.',
  })
  today: string;
}

/** Substitui o diagnóstico e a correção inteiros. */
export class SaveCorrectionDto {
  @ApiPropertyOptional({ enum: ErrorCategory, nullable: true })
  @IsOptional()
  @IsEnum(ErrorCategory, { message: 'Motivo do erro inválido.' })
  category?: ErrorCategory | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'O conteúdo deve ter no máximo 100 caracteres.' })
  contentLabel?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000, { message: NOTES_MESSAGE })
  mistakeNotes?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000, { message: NOTES_MESSAGE })
  correctionNotes?: string | null;

  @ApiProperty()
  @IsBoolean()
  theoryReviewed: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000, { message: NOTES_MESSAGE })
  learningNotes?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000, { message: NOTES_MESSAGE })
  preventionNotes?: string | null;

  /** Conclui a correção: exige todos os passos e agenda as revisões. */
  @ApiProperty()
  @IsBoolean()
  complete: boolean;

  /** Dia no fuso do aparelho. */
  @ApiProperty({ example: '2026-12-22' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'A data deve estar no formato YYYY-MM-DD.',
  })
  today: string;
}
