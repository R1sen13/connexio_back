import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { DocumentsService } from './docs.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReqUserId } from '../../common/decorators/request-user.decorator';
import { CreateDoc } from './dto/docs-creation.dto';
import { UpdateDoc } from './dto/docs-update.dto';

@UseGuards(JwtAuthGuard)
@Controller('docs')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get()
  getDocs(@ReqUserId() userId: string) {
    return this.documentsService.getDocs(userId);
  }

  @Post()
  addDoc(@ReqUserId() userId: string, @Body() doc: CreateDoc) {
    return this.documentsService.addDoc(userId, doc);
  }

  @Get(':id')
  getDocById(@ReqUserId() userId: string, @Param('id') id: string) {
    return this.documentsService.getDocById(userId, id);
  }

  @Patch(':id')
  updateDocById(@ReqUserId() userId: string, @Param('id') id: string, @Body() doc: UpdateDoc) {
    return this.documentsService.updateDocById(userId, id, doc);
  }

  @Delete(':id')
  deleteDocById(@ReqUserId() userId: string, @Param('id') id: string) {
    return this.documentsService.deleteDocById(userId, id);
  }
}
