import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StudyTrack } from '@prisma/client';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateSubjectDto {
  @ApiProperty({ example: 'Matemática' })
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome da disciplina.' })
  @MaxLength(80, { message: 'O nome deve ter no máximo 80 caracteres.' })
  name: string;

  @ApiPropertyOptional({ example: 'Álgebra, geometria e funções para o ENEM' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  @ApiProperty({ example: '#8BAA98' })
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'Informe uma cor hexadecimal válida (ex.: #8BAA98).',
  })
  color: string;

  @ApiPropertyOptional({ enum: StudyTrack, isArray: true })
  @IsOptional()
  @IsArray({ message: 'Os focos de estudo devem ser uma lista.' })
  @ArrayUnique({ message: 'Não repita focos de estudo.' })
  @IsEnum(StudyTrack, {
    each: true,
    message: 'Foco inválido. Use: uece, concurso, enem ou ingles.',
  })
  tracks?: StudyTrack[];
}
