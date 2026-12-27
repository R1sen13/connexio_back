import { ApiProperty } from '@nestjs/swagger';
import { Visibility } from '@prisma/client';
import type { JsonValue } from '@prisma/client/runtime/client';

export class DocumentTagResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;
}

export class DocumentResponse {
  @ApiProperty({ description: 'Уникальный идентификатор документа', format: 'uuid' })
  id: string;

  @ApiProperty({ description: 'Название документа', example: 'Инструкция по деплою' })
  name: string;

  @ApiProperty({ description: 'Краткое описание документа' })
  description: string;

  @ApiProperty({
    type: Object,
    description: 'Структурированное содержимое документа в формате JSON',
  })
  body: JsonValue;

  @ApiProperty({ enum: Visibility, description: 'Видимость документа' })
  visibility: Visibility;

  @ApiProperty({ description: 'ID автора документа', format: 'uuid' })
  authorId: string;

  @ApiProperty({ type: [DocumentTagResponse] })
  tags: DocumentTagResponse[];

  @ApiProperty({ type: [DocumentTagResponse] })
  links: DocumentTagResponse[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(doc: {
    id: string;
    name: string;
    description: string;
    body: JsonValue;
    visibility: Visibility;
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
    tags?: Array<{ id: string; name: string }>;
    outgoingLinks?: Array<{ toDoc: { id: string; name: string } }>;
  }) {
    this.id = doc.id;
    this.name = doc.name;
    this.description = doc.description;
    this.body = doc.body;
    this.visibility = doc.visibility;
    this.authorId = doc.authorId;
    this.tags = doc.tags ?? [];
    this.links = doc.outgoingLinks?.map(({ toDoc }) => toDoc) ?? [];
    this.createdAt = doc.createdAt;
    this.updatedAt = doc.updatedAt;
  }
}

export class DocumentsListResponse {
  @ApiProperty({ type: [DocumentResponse] })
  data: DocumentResponse[];

  @ApiProperty({ description: 'Количество доступных документов', example: 10 })
  count: number;
}

export class DocumentDeleteResponse {
  @ApiProperty({ example: true })
  success: boolean;
}
