import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TagCreateDto {
  @ApiProperty()
  @IsString()
  name: string;
}
