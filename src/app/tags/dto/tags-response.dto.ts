import { ApiProperty } from '@nestjs/swagger';

export class TagResponse {
  @ApiProperty({
    description: 'Уникальный идентификатор тега',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({ description: 'Имя тега', example: 'nestjs' })
  name: string;

  constructor(tag: { id: string; name: string }) {
    this.id = tag.id;
    this.name = tag.name;
  }
}

export class TagsListResponse {
  @ApiProperty({ type: [TagResponse], description: 'Список тегов' })
  result: TagResponse[];

  @ApiProperty({ description: 'Общее количество тегов', example: 2 })
  count: number;
}

export class TagDeleteResponse {
  @ApiProperty({
    description: 'Сообщение о результате удаления',
    example: 'Tag f47ac10b-58cc-4372-a567-0e02b2c3d479 deleted',
  })
  message: string;
}
