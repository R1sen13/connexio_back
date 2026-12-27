import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TagCreateDto } from './dto/tags-creation.dto';
import { TagsPatchDto } from './dto/tags-patch.dto';
import { TagDeleteResponse, TagResponse, TagsListResponse } from './dto/tags-response.dto';

@UseGuards(JwtAuthGuard)
@Controller('tags')
@ApiTags('Tags')
@ApiCookieAuth('access_token')
@ApiUnauthorizedResponse({ description: 'Access token отсутствует, недействителен или истёк.' })
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить список тегов',
    description: 'Возвращает все доступные теги и их общее количество.',
  })
  @ApiOkResponse({ description: 'Список тегов успешно получен.', type: TagsListResponse })
  getTags() {
    return this.tagsService.getTags();
  }

  @Post()
  @ApiOperation({
    summary: 'Создать тег',
    description: 'Создаёт новый тег с уникальным именем.',
  })
  @ApiCreatedResponse({ description: 'Тег успешно создан.', type: TagResponse })
  @ApiBadRequestResponse({ description: 'Некорректное тело запроса.' })
  createTag(@Body() tag: TagCreateDto) {
    return this.tagsService.createTag(tag);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить тег по ID',
    description: 'Возвращает тег по его уникальному идентификатору.',
  })
  @ApiParam({ name: 'id', description: 'Уникальный ID тега', format: 'uuid' })
  @ApiOkResponse({ description: 'Тег найден.', type: TagResponse })
  @ApiNotFoundResponse({ description: 'Тег с указанным ID не найден.' })
  getTagById(@Param('id') id: string) {
    return this.tagsService.getTagById(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Обновить тег',
    description: 'Изменяет имя существующего тега.',
  })
  @ApiParam({ name: 'id', description: 'Уникальный ID тега', format: 'uuid' })
  @ApiOkResponse({ description: 'Тег успешно обновлён.', type: TagResponse })
  @ApiBadRequestResponse({ description: 'Некорректное тело запроса.' })
  @ApiNotFoundResponse({ description: 'Тег с указанным ID не найден.' })
  updateTag(@Param('id') id: string, @Body() tag: TagsPatchDto) {
    return this.tagsService.updateTag(id, tag);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Удалить тег',
    description: 'Удаляет тег по его уникальному идентификатору.',
  })
  @ApiParam({ name: 'id', description: 'Уникальный ID тега', format: 'uuid' })
  @ApiOkResponse({ description: 'Тег успешно удалён.', type: TagDeleteResponse })
  @ApiNotFoundResponse({ description: 'Тег с указанным ID не найден.' })
  deleteTag(@Param('id') id: string) {
    return this.tagsService.deleteTag(id);
  }
}
