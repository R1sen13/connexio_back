import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Visibility, Prisma } from '@prisma/client';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateDoc {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsObject()
  body: Prisma.InputJsonValue;

  @ApiPropertyOptional({ enum: Visibility, default: Visibility.PRIVATE })
  @IsEnum(Visibility)
  @IsOptional()
  visibility?: Visibility;

  @ApiPropertyOptional({ type: [String], description: 'Имена тегов документа' })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @IsOptional()
  tagNames?: string[];

  @ApiPropertyOptional({ type: [String], description: 'ID документов, на которые ссылаемся' })
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  @IsOptional()
  linkIds?: string[];
}
