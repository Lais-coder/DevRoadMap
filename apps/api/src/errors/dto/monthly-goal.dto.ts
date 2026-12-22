import { ApiProperty } from '@nestjs/swagger';
import { StudyTrack } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateMonthlyGoalDto {
  @ApiProperty({ enum: StudyTrack })
  @IsEnum(StudyTrack, {
    message: 'Foco inválido. Use: uece, concurso, enem ou ingles.',
  })
  track: StudyTrack;

  @ApiProperty({ example: '2027-01' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'O mês deve estar no formato YYYY-MM.',
  })
  month: string;

  @ApiProperty({ example: 'Zerar as pendências de Matemática' })
  @IsString()
  @IsNotEmpty({ message: 'Escreva a meta antes de adicionar.' })
  @MaxLength(200, { message: 'A meta deve ter no máximo 200 caracteres.' })
  text: string;
}

export class UpdateMonthlyGoalDto {
  @ApiProperty()
  @IsBoolean()
  done: boolean;
}
