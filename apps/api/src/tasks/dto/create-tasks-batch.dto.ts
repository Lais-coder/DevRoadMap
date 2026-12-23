import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  ValidateNested,
} from 'class-validator';

import { CreateTaskDto } from './create-task.dto';

export class CreateTasksBatchDto {
  @ApiProperty({ type: [CreateTaskDto] })
  @IsArray({ message: 'Envie uma lista de atividades.' })
  @ArrayMinSize(1, { message: 'Envie pelo menos uma atividade.' })
  @ArrayMaxSize(100, { message: 'Envie no máximo 100 atividades por vez.' })
  @ValidateNested({ each: true })
  @Type(() => CreateTaskDto)
  tasks: CreateTaskDto[];
}
