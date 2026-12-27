import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class TagCreateDto {
  @ApiProperty({
    description: 'Уникальное имя тега',
    example: 'nestjs',
    minLength: 1,
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
