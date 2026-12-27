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
  @ApiProperty({ description: 'Название документа', example: 'Инструкция по деплою' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Краткое описание документа',
    example: 'Пошаговое описание процесса деплоя',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Структурированное содержимое документа в формате JSON',
    example: { blocks: [{ type: 'paragraph', text: 'Текст документа' }] },
    type: Object,
  })
  @IsObject()
  body: Prisma.InputJsonValue;

  @ApiPropertyOptional({
    enum: Visibility,
    default: Visibility.PRIVATE,
    description: 'Круг пользователей, которым доступен документ',
  })
  @IsEnum(Visibility)
  @IsOptional()
  visibility?: Visibility;

  @ApiPropertyOptional({
    type: [String],
    description: 'Имена тегов документа',
    example: ['nestjs', 'prisma'],
  })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @IsOptional()
  tagNames?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'ID документов, на которые ссылается текущий документ',
    format: 'uuid',
    example: ['8a9a0f4e-9f7d-4c48-bc77-5fbd2e4ad1f8'],
  })
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  @IsOptional()
  linkIds?: string[];
}
