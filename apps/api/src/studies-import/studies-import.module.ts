import { Module } from '@nestjs/common';

import { StudiesImportController } from './studies-import.controller';
import { StudiesImportService } from './studies-import.service';

@Module({
  controllers: [StudiesImportController],
  providers: [StudiesImportService],
})
export class StudiesImportModule {}
