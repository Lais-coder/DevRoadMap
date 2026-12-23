import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TopicPriority, TopicStatus } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { IsStudyLink } from '../../common/is-study-link.decorator';

export class CreateTopicDto {
  @ApiProperty({ example: 'Funções do 2º grau' })
  @IsString()
  @IsNotEmpty({ message: 'Informe o título do conteúdo.' })
  @MaxLength(120, { message: 'O título deve ter no máximo 120 caracteres.' })
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  parentId?: string;

  @ApiPropertyOptional({ enum: TopicStatus, default: TopicStatus.not_started })
  @IsOptional()
  @IsEnum(TopicStatus)
  status?: TopicStatus;

  @ApiPropertyOptional({ enum: TopicPriority, default: TopicPriority.medium })
  @IsOptional()
  @IsEnum(TopicPriority)
  priority?: TopicPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  notes?: string;

  @ApiPropertyOptional({ example: 'https://developer.mozilla.org/' })
  @IsOptional()
  @IsStudyLink()
  studyLink?: string;
}
