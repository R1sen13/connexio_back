import { ApiProperty } from '@nestjs/swagger';
import { Visibility } from '@prisma/client';
import type { JsonValue } from '@prisma/client/runtime/client';

class DocumentTagResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;
}

export class DocumentResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ type: Object })
  body: JsonValue;

  @ApiProperty()
  visibility: Visibility;

  @ApiProperty()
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
