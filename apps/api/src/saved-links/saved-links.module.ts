import { Module } from '@nestjs/common';

import { SavedLinksController } from './saved-links.controller';
import { SavedLinksService } from './saved-links.service';

@Module({
  controllers: [SavedLinksController],
  providers: [SavedLinksService],
})
export class SavedLinksModule {}
