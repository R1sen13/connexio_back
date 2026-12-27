import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { DocumentsService } from './docs.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReqUserId } from '../../common/decorators/request-user.decorator';
import { CreateDoc } from './dto/docs-creation.dto';

@UseGuards(JwtAuthGuard)
@Controller('docs')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get()
  getDocs(@ReqUserId() userId: string) {
    return this.documentsService.getDocs(userId);
  }

  @Post()
  addDoc(@Body() doc: CreateDoc) {
    return this.documentsService.addDoc(doc);
  }

  @Get(':id')
  getDocById(@ReqUserId() userId: string, @Param('id') id: string) {
    return this.documentsService.getDocById(userId, id);
  }

  @Patch(':id')
  updateDocById(@Param('id') id: string) {
    return this.documentsService.updateDocById(id);
  }
}
