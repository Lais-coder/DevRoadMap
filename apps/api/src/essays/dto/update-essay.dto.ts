import { PartialType } from '@nestjs/swagger';

import { CreateEssayDto } from './create-essay.dto';

export class UpdateEssayDto extends PartialType(CreateEssayDto) {}
