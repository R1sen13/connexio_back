import { PartialType } from '@nestjs/swagger';
import { CreateDoc } from './docs-creation.dto';

export class UpdateDoc extends PartialType(CreateDoc) {}
