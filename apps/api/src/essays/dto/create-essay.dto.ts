import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EssayArea, EssayStatus, StudyTrack } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateEssayDto {
  @ApiProperty({ example: 'Desafios da mobilidade urbana no Brasil' })
  @IsString()
  @IsNotEmpty({ message: 'Informe o tema da redação.' })
  @MaxLength(200, { message: 'O tema deve ter no máximo 200 caracteres.' })
  theme: string;

  @ApiProperty({ enum: EssayArea })
  @IsEnum(EssayArea, { message: 'Área da redação inválida.' })
  area: EssayArea;

  @ApiPropertyOptional({ enum: StudyTrack, nullable: true })
  @IsOptional()
  @IsEnum(StudyTrack, {
    message: 'Foco inválido. Use: uece, concurso, enem ou ingles.',
  })
  track?: StudyTrack | null;

  @ApiPropertyOptional({ enum: EssayStatus, default: EssayStatus.start })
  @IsOptional()
  @IsEnum(EssayStatus, { message: 'Status da redação inválido.' })
  status?: EssayStatus;

  @ApiPropertyOptional({ minimum: 0, maximum: 1000, nullable: true })
  @IsOptional()
  @IsInt({ message: 'A nota deve ser um número inteiro.' })
  @Min(0, { message: 'A nota mínima é 0.' })
  @Max(1000, { message: 'A nota máxima é 1000.' })
  score?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1000, {
    message: 'As observações devem ter no máximo 1000 caracteres.',
  })
  feedback?: string | null;
}
