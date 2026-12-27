import { Module } from '@nestjs/common';
import { TagsService } from './tags.service';
import { TagsController } from './tags.controller';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [],
  providers: [TagsService, JwtService],
  controllers: [TagsController],
})
export class TagsModule {}
