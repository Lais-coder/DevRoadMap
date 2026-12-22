import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ErrorCategory,
  ErrorKind,
  ErrorStatus,
  EssayArea,
  EssayStatus,
  ReviewResult,
  ReviewStage,
  StudyTrack,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import { IsStudyLink } from '../../common/is-study-link.decorator';
import { ImportItemDto } from './import-item.dto';

export class ImportEssayDto extends ImportItemDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  theme: string;

  @ApiProperty({ enum: EssayArea })
  @IsEnum(EssayArea)
  area: EssayArea;

  @ApiPropertyOptional({ enum: StudyTrack })
  @IsOptional()
  @IsEnum(StudyTrack)
  track?: StudyTrack;

  @ApiProperty({ enum: EssayStatus })
  @IsEnum(EssayStatus)
  status: EssayStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  score?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  feedback?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  createdAt?: string;
}

export class ImportReviewDto extends ImportItemDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  cycle: number;

  @ApiProperty({ enum: ReviewStage })
  @IsEnum(ReviewStage)
  stage: ReviewStage;

  @ApiProperty()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  scheduledDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  completedAt?: string;

  @ApiPropertyOptional({ enum: ReviewResult })
  @IsOptional()
  @IsEnum(ReviewResult)
  result?: ReviewResult;
}

export class ImportQuestionDto extends ImportItemDto {
  @ApiProperty()
  @IsInt()
  number: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  title: string;

  @ApiProperty({ enum: ErrorKind })
  @IsEnum(ErrorKind)
  kind: ErrorKind;

  @ApiProperty({ enum: ErrorStatus })
  @IsEnum(ErrorStatus)
  status: ErrorStatus;

  @ApiPropertyOptional({ enum: ErrorCategory })
  @IsOptional()
  @IsEnum(ErrorCategory)
  category?: ErrorCategory;

  @ApiPropertyOptional({ enum: StudyTrack })
  @IsOptional()
  @IsEnum(StudyTrack)
  track?: StudyTrack;

  /** Id local (de `subjects`) ou de uma disciplina que já está na conta. */
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  topicId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  source?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  contentLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStudyLink()
  studyLink?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  mistakeNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  correctionNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  learningNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  preventionNotes?: string;

  @ApiProperty()
  @IsBoolean()
  theoryReviewed: boolean;

  @ApiProperty()
  @IsBoolean()
  canExplain: boolean;

  @ApiProperty()
  @IsBoolean()
  solvesSimilar: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  correctedAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  createdAt?: string;

  @ApiProperty({ type: [ImportReviewDto] })
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => ImportReviewDto)
  reviews: ImportReviewDto[];
}

export class ImportGoalDto extends ImportItemDto {
  @ApiPropertyOptional({ enum: StudyTrack })
  @IsOptional()
  @IsEnum(StudyTrack)
  track?: StudyTrack;

  @ApiProperty()
  @Matches(/^\d{4}-\d{2}$/)
  month: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  text: string;

  @ApiProperty()
  @IsBoolean()
  done: boolean;
}
