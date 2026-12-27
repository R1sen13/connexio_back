import { Module } from '@nestjs/common';
import { DocumentsController } from './docs.controller';
import { DocumentsService } from './docs.service';

@Module({
  imports: [],
  controllers: [DocumentsController],
  providers: [DocumentsService],
})
export class DocumentsModule {}
