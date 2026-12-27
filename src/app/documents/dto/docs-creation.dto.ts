import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { Visibility } from '@prisma/client';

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
  body: Record<string, unknown>;

  @ApiProperty()
  @IsEnum(Visibility)
  @IsOptional()
  visibility?: Visibility;
}
