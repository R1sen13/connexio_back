import { ApiProperty } from '@nestjs/swagger';

export class TagResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  constructor(tag: { id: string; name: string }) {
    this.id = tag.id;
    this.name = tag.name;
  }
}
