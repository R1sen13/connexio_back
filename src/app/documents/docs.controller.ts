import { Controller, Get } from '@nestjs/common';
import { DocumentsService } from './docs.service';

@Controller('docs')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get()
  getDocs() {
    return this.documentsService.getDocs();
  }
}
