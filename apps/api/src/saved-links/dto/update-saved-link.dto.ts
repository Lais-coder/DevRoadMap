import { PartialType } from '@nestjs/swagger';

import { CreateSavedLinkDto } from './create-saved-link.dto';

export class UpdateSavedLinkDto extends PartialType(CreateSavedLinkDto) {}
