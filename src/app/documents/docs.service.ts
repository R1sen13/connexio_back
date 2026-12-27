import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastracture/prisma/prisma.service';
import { CreateDoc } from './dto/docs-creation.dto';
import { Prisma, Visibility } from '@prisma/client';
import { DocumentResponse } from './dto/docs-response.dto';
import { UpdateDoc } from './dto/docs-update.dto';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDocs(userId: string) {
    const data = await this.prisma.doc.findMany({
      where: {
        OR: [{ authorId: userId }, { visibility: Visibility.PUBLIC }],
      },
      include: this.getDocumentRelations(userId),
      orderBy: { updatedAt: 'desc' },
    });

    return {
      data: data.map((doc) => new DocumentResponse(doc)),
      count: data.length,
    };
  }

  async addDoc(userId: string, input: CreateDoc) {
    const tagNames = this.normalizeTagNames(input.tagNames);
    const linkIds = this.normalizeIds(input.linkIds);

    const created = await this.prisma.$transaction(async (tx) => {
      const targetIds = await this.validateLinkIds(tx, userId, linkIds);
      const tags = await Promise.all(
        tagNames.map((name) =>
          tx.tag.upsert({
            where: { name },
            create: { name },
            update: {},
          }),
        ),
      );

      const doc = await tx.doc.create({
        data: {
          name: input.name,
          description: input.description,
          body: input.body,
          visibility: input.visibility ?? Visibility.PRIVATE,
          authorId: userId,
          tags: {
            connect: tags.map(({ id }) => ({ id })),
          },
          outgoingLinks: {
            create: targetIds.map((toDocId) => ({
              toDoc: { connect: { id: toDocId } },
            })),
          },
        },
      });

      return tx.doc.findUniqueOrThrow({
        where: { id: doc.id },
        include: this.getDocumentRelations(userId),
      });
    });

    return new DocumentResponse(created);
  }

  async getDocById(userId: string, id: string) {
    const doc = await this.prisma.doc.findFirst({
      where: {
        id,
        OR: [{ authorId: userId }, { visibility: Visibility.PUBLIC }],
      },
      include: this.getDocumentRelations(userId),
    });

    if (!doc) {
      throw new NotFoundException(`Doc was not found with id ${id}`);
    }

    return new DocumentResponse(doc);
  }

  async updateDocById(userId: string, id: string, input: UpdateDoc) {
    await this.getOwnedDoc(userId, id);

    const tagNames =
      input.tagNames === undefined ? undefined : this.normalizeTagNames(input.tagNames);
    const linkIds = input.linkIds === undefined ? undefined : this.normalizeIds(input.linkIds);

    const updated = await this.prisma.$transaction(async (tx) => {
      const data: Prisma.DocUpdateInput = {};

      if (input.name !== undefined) data.name = input.name;
      if (input.description !== undefined) data.description = input.description;
      if (input.body !== undefined) data.body = input.body;
      if (input.visibility !== undefined) data.visibility = input.visibility;

      if (tagNames !== undefined) {
        const tags = await Promise.all(
          tagNames.map((name) =>
            tx.tag.upsert({
              where: { name },
              create: { name },
              update: {},
            }),
          ),
        );

        data.tags = {
          set: tags.map(({ id: tagId }) => ({ id: tagId })),
        };
      }

      const doc = await tx.doc.update({
        where: { id },
        data,
      });

      if (linkIds !== undefined) {
        const targetIds = await this.validateLinkIds(tx, userId, linkIds, id);

        await tx.docLink.deleteMany({ where: { fromDocId: id } });

        if (targetIds.length > 0) {
          await tx.docLink.createMany({
            data: targetIds.map((toDocId) => ({ fromDocId: id, toDocId })),
          });
        }
      }

      return tx.doc.findUniqueOrThrow({
        where: { id: doc.id },
        include: this.getDocumentRelations(userId),
      });
    });

    return new DocumentResponse(updated);
  }

  async deleteDocById(userId: string, id: string) {
    await this.getOwnedDoc(userId, id);
    await this.prisma.doc.delete({ where: { id } });

    return { success: true };
  }

  private async getOwnedDoc(userId: string, id: string) {
    const doc = await this.prisma.doc.findFirst({
      where: { id, authorId: userId },
      select: { id: true },
    });

    if (!doc) {
      throw new NotFoundException(`Doc was not found with id ${id}`);
    }

    return doc;
  }

  private getDocumentRelations(userId: string) {
    return {
      tags: true,
      outgoingLinks: {
        where: {
          toDoc: {
            OR: [{ authorId: userId }, { visibility: Visibility.PUBLIC }],
          },
        },
        include: {
          toDoc: {
            select: { id: true, name: true },
          },
        },
      },
    } satisfies Prisma.DocInclude;
  }

  private normalizeTagNames(tagNames: string[] | undefined) {
    return [...new Set((tagNames ?? []).map((name) => name.trim().toLowerCase()).filter(Boolean))];
  }

  private normalizeIds(ids: string[] | undefined) {
    return [...new Set(ids ?? [])];
  }

  private async validateLinkIds(
    tx: Prisma.TransactionClient,
    userId: string,
    linkIds: string[],
    sourceDocId?: string,
  ) {
    if (sourceDocId && linkIds.includes(sourceDocId)) {
      throw new BadRequestException('Документ не может ссылаться на самого себя');
    }

    if (linkIds.length === 0) return [];

    const docs = await tx.doc.findMany({
      where: {
        id: { in: linkIds },
        OR: [{ authorId: userId }, { visibility: Visibility.PUBLIC }],
      },
      select: { id: true },
    });

    if (docs.length !== linkIds.length) {
      throw new BadRequestException('Один или несколько документов для ссылки недоступны');
    }

    return linkIds;
  }
}
