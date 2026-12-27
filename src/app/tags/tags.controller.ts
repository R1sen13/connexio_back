import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TagCreateDto } from './dto/tags-creation.dto';
import { TagsPatchDto } from './dto/tags-patch.dto';
import { ApiParam } from '@nestjs/swagger';

@UseGuards(JwtAuthGuard)
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  getTags() {
    return this.tagsService.getTags();
  }

  @Post()
  createTag(@Body() tag: TagCreateDto) {
    return this.tagsService.createTag(tag);
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'ID тэга', format: 'uuid' })
  getTagById(@Param('id') id: string) {
    return this.tagsService.getTagById(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'ID тэга', format: 'uuid' })
  updateTag(@Param('id') id: string, @Body() tag: TagsPatchDto) {
    return this.tagsService.updateTag(id, tag);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'ID тэга', format: 'uuid' })
  deleteTag(@Param('id') id: string) {
    return this.tagsService.deleteTag(id);
  }
}
