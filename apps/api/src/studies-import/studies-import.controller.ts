import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ImportStudiesDto } from './dto/import-studies.dto';
import { StudiesImportService } from './studies-import.service';

@ApiTags('Studies import')
@ApiBearerAuth()
@Roles('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('studies-import')
export class StudiesImportController {
  constructor(private readonly importService: StudiesImportService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({
    summary: 'Importa os estudos salvos no aparelho (pode ser repetido)',
  })
  importStudies(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ImportStudiesDto,
  ) {
    return this.importService.importStudies(user.id, dto);
  }
}
