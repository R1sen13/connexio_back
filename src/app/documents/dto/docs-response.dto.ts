import { ApiProperty } from '@nestjs/swagger';
import { Visibility } from '@prisma/client';
import { JsonValue } from '@prisma/client/runtime/client';

export class DocumentResponse {
  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  body: JsonValue;

  @ApiProperty()
  visibility: Visibility;

  @ApiProperty()
  author: string;

  constructor(doc: {
    name: string;
    description: string;
    body: JsonValue;
    visibility: Visibility;
    authorId: string;
  }) {
    this.name = doc.name;
    this.description = doc.description;
    this.body = doc.body;
    this.visibility = doc.visibility;
    this.author = doc.authorId;
  }
}
