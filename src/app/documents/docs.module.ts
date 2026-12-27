import { Module } from '@nestjs/common';
import { DocumentsController } from './docs.controller';
import { DocumentsService } from './docs.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [],
  controllers: [DocumentsController],
  providers: [DocumentsService, JwtService],
})
export class DocumentsModule {}
