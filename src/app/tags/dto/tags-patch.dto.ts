import { PartialType } from '@nestjs/swagger';
import { TagCreateDto } from './tags-creation.dto';

export class TagsPatchDto extends PartialType(TagCreateDto) {}
