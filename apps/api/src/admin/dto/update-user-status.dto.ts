import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateUserStatusDto {
  @ApiProperty({ example: false })
  @IsBoolean({ message: 'Informe se a conta fica ativa (true) ou não (false).' })
  isActive: boolean;
}
