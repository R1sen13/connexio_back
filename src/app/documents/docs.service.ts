import { Injectable, Logger, NotFoundException, Param } from '@nestjs/common';
import { PrismaService } from '../../infrastracture/prisma/prisma.service';
import { CreateDoc } from './dto/docs-creation.dto';
import { Visibility } from '@prisma/client';
import { DocumentResponse } from './dto/docs-response.dto';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  constructor(private readonly prisma: PrismaService) {}

  async getDocs(userId: string) {
    const data = await this.prisma.doc.findMany({
      where: {
        authorId: userId,
      },
    });

    const result = data.map((doc) => {
      return new DocumentResponse(doc);
    });

    const count = data.length;

    return {
      result,
      count,
    };
  }

  async addDoc(doc: CreateDoc) {}

  async getDocById(userId: string, id: string) {
    const doc = await this.prisma.doc.findFirst({
      where: {
        id,
      },
    });

    if (!doc) {
      throw new NotFoundException(`Doc was not found with id ${id}`);
    }

    if (doc.authorId && doc.authorId !== userId && doc.visibility != Visibility.PUBLIC) {
      throw new NotFoundException(`Doc was not found with id ${id}`);
    }

    return new DocumentResponse(doc);
  }

  async updateDocById(id: string) {}
}
