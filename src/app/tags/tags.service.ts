import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastracture/prisma/prisma.service';
import { TagResponse } from './dto/tags-response.dto';
import { TagCreateDto } from './dto/tags-creation.dto';
import { randomUUID } from 'crypto';
import { TagsPatchDto } from './dto/tags-patch.dto';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTags() {
    const data = await this.prisma.tag.findMany();
    const count = data.length;

    const result = data.map((tag) => {
      return new TagResponse(tag);
    });

    return {
      result,
      count,
    };
  }

  async createTag(tag: TagCreateDto) {
    const { name } = tag;
    const newTag = await this.prisma.tag.create({
      data: {
        id: randomUUID(),
        name,
      },
    });

    return new TagResponse(newTag);
  }

  async getTagById(id: string) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        id: id,
      },
    });

    if (!tag) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    }

    return new TagResponse(tag);
  }

  async updateTag(id: string, tag: TagsPatchDto) {
    if (!tag) {
      throw new BadRequestException(`Body is empty`);
    }

    const { name } = tag;

    const oldTag = await this.prisma.tag.findFirst({
      where: {
        id: id,
      },
    });

    if (!oldTag) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    }

    const newTag = await this.prisma.tag.update({
      where: {
        id: id,
      },
      data: {
        name,
      },
    });

    return new TagResponse(newTag);
  }

  async deleteTag(id: string) {
    const tag = await this.prisma.tag.findFirst({
      where: {
        id: id,
      },
    });

    if (!tag) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    }

    await this.prisma.tag.delete({
      where: {
        id: id,
      },
    });

    return {
      message: `Tag ${id} deleted`,
    };
  }
}
