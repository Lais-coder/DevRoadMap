import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminUsersService } from './admin-users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Admin - Usuários')
@ApiBearerAuth()
@Roles('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os usuários comuns' })
  findAll() {
    return this.adminUsersService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um usuário comum' })
  create(@Body() dto: CreateUserDto) {
    return this.adminUsersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edita o nome e/ou o e-mail de um usuário' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.adminUsersService.update(id, dto);
  }

  @Patch(':id/password')
  @ApiOperation({ summary: 'Redefine a senha de um usuário' })
  resetPassword(@Param('id') id: string, @Body() dto: ResetPasswordDto) {
    return this.adminUsersService.resetPassword(id, dto.password);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Desativa ou reativa um usuário' })
  setStatus(@Param('id') id: string, @Body() dto: UpdateUserStatusDto) {
    return this.adminUsersService.setStatus(id, dto.isActive);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Exclui um usuário e todos os dados de estudo dele',
  })
  delete(@Param('id') id: string) {
    return this.adminUsersService.delete(id);
  }
}
