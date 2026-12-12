import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'lais@devroadmap.app' })
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'MinhaSenhaForte123' })
  @IsString()
  @IsNotEmpty({ message: 'Informe sua senha.' })
  @MaxLength(128)
  password: string;
}
