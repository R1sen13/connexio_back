import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  constructor() {}

  async getDocs() {
    return {};
  }
}
