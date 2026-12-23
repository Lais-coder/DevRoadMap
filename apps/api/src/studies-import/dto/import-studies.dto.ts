import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  StudyTaskStatus,
  StudyTrack,
  TopicPriority,
  TopicStatus,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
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
import {
  ImportEssayDto,
  ImportGoalDto,
  ImportQuestionDto,
} from './import-notebook.dto';

export class ImportSubjectDto extends ImportItemDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty()
  @Matches(/^#[0-9A-Fa-f]{6}$/)
  color: string;

  @ApiProperty({ enum: StudyTrack, isArray: true })
  @IsArray()
  @ArrayUnique()
  @IsEnum(StudyTrack, { each: true })
  tracks: StudyTrack[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  createdAt?: string;
}

export class ImportTopicDto extends ImportItemDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  subjectId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  title: string;

  @ApiProperty({ enum: TopicStatus })
  @IsEnum(TopicStatus)
  status: TopicStatus;

  @ApiProperty({ enum: TopicPriority })
  @IsEnum(TopicPriority)
  priority: TopicPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStudyLink()
  studyLink?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  createdAt?: string;
}

export class ImportTaskDto extends ImportItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  topicId?: string;

  @ApiPropertyOptional({ enum: StudyTrack })
  @IsOptional()
  @IsEnum(StudyTrack)
  track?: StudyTrack;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  title: string;

  @ApiProperty()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @ApiProperty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  startTime: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(1440)
  durationMinutes: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsStudyLink()
  studyLink?: string;

  @ApiProperty({ enum: StudyTaskStatus })
  @IsEnum(StudyTaskStatus)
  status: StudyTaskStatus;
}

export class ImportStudiesDto {
  @ApiProperty({ type: [ImportSubjectDto] })
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => ImportSubjectDto)
  subjects: ImportSubjectDto[];

  @ApiProperty({ type: [ImportTopicDto] })
  @IsArray()
  @ArrayMaxSize(3000)
  @ValidateNested({ each: true })
  @Type(() => ImportTopicDto)
  topics: ImportTopicDto[];

  @ApiProperty({ type: [ImportTaskDto] })
  @IsArray()
  @ArrayMaxSize(5000)
  @ValidateNested({ each: true })
  @Type(() => ImportTaskDto)
  tasks: ImportTaskDto[];

  @ApiPropertyOptional({ type: [ImportEssayDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => ImportEssayDto)
  essays?: ImportEssayDto[];

  @ApiPropertyOptional({ type: [ImportQuestionDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3000)
  @ValidateNested({ each: true })
  @Type(() => ImportQuestionDto)
  questions?: ImportQuestionDto[];

  @ApiPropertyOptional({ type: [ImportGoalDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => ImportGoalDto)
  goals?: ImportGoalDto[];
}
