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
import { DocumentsService } from './docs.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReqUserId } from '../../common/decorators/request-user.decorator';
import { CreateDoc } from './dto/docs-creation.dto';
import { UpdateDoc } from './dto/docs-update.dto';
import {
  DocumentDeleteResponse,
  DocumentResponse,
  DocumentsListResponse,
} from './dto/docs-response.dto';

@UseGuards(JwtAuthGuard)
@Controller('docs')
@ApiTags('Documents')
@ApiCookieAuth('access_token')
@ApiUnauthorizedResponse({ description: 'Access token отсутствует, недействителен или истёк.' })
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить доступные документы',
    description:
      'Возвращает документы текущего пользователя и документы с публичной видимостью. Документы отсортированы по дате последнего изменения.',
  })
  @ApiOkResponse({ description: 'Список доступных документов.', type: DocumentsListResponse })
  getDocs(@ReqUserId() userId: string) {
    return this.documentsService.getDocs(userId);
  }

  @Post()
  @ApiOperation({
    summary: 'Создать документ',
    description:
      'Создаёт документ от имени текущего пользователя. Теги создаются автоматически, если ещё не существуют. В linkIds передаются ID доступных документов.',
  })
  @ApiCreatedResponse({ description: 'Документ успешно создан.', type: DocumentResponse })
  @ApiBadRequestResponse({
    description: 'Некорректные данные, недоступная ссылка или ссылка документа на самого себя.',
  })
  addDoc(@ReqUserId() userId: string, @Body() doc: CreateDoc) {
    return this.documentsService.addDoc(userId, doc);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить документ по ID',
    description:
      'Возвращает документ, если он принадлежит текущему пользователю или имеет публичную видимость.',
  })
  @ApiParam({ name: 'id', description: 'ID документа', format: 'uuid' })
  @ApiOkResponse({ description: 'Документ найден.', type: DocumentResponse })
  @ApiNotFoundResponse({ description: 'Документ не найден или недоступен текущему пользователю.' })
  getDocById(@ReqUserId() userId: string, @Param('id') id: string) {
    return this.documentsService.getDocById(userId, id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Обновить документ',
    description:
      'Обновляет документ текущего пользователя. Переданные tagNames полностью заменяют текущие теги, а linkIds полностью заменяют исходящие ссылки.',
  })
  @ApiParam({ name: 'id', description: 'ID документа', format: 'uuid' })
  @ApiOkResponse({ description: 'Документ успешно обновлён.', type: DocumentResponse })
  @ApiBadRequestResponse({
    description: 'Некорректные данные, недоступная ссылка или ссылка документа на самого себя.',
  })
  @ApiNotFoundResponse({
    description: 'Документ не найден или не принадлежит текущему пользователю.',
  })
  updateDocById(@ReqUserId() userId: string, @Param('id') id: string, @Body() doc: UpdateDoc) {
    return this.documentsService.updateDocById(userId, id, doc);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Удалить документ',
    description: 'Удаляет документ текущего пользователя и связанные с ним ссылки.',
  })
  @ApiParam({ name: 'id', description: 'ID документа', format: 'uuid' })
  @ApiOkResponse({ description: 'Документ успешно удалён.', type: DocumentDeleteResponse })
  @ApiNotFoundResponse({
    description: 'Документ не найден или не принадлежит текущему пользователю.',
  })
  deleteDocById(@ReqUserId() userId: string, @Param('id') id: string) {
    return this.documentsService.deleteDocById(userId, id);
  }
}
