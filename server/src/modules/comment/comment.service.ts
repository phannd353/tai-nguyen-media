import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database';
import { CommentCreateDto, CommentQueryDto, CommentUpdateDto } from './dto';

@Injectable()
export class CommentService {
  constructor(private readonly prisma: PrismaService) {}

  async createComment(authorId: string, payload: CommentCreateDto) {
    await this.getResource(payload.resourceId);

    if (payload.parentId) {
      await this.getParentComment(payload.parentId, payload.resourceId);
    }

    const comment = await this.prisma.comment.create({
      data: {
        content: payload.content,
        authorId,
        resourceId: payload.resourceId,
        parentId: payload.parentId,
      },
    });

    return { id: comment.id, success: true };
  }

  async getComments(query: CommentQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const where = {
      ...(query.resourceId && { resourceId: query.resourceId }),
      ...(query.authorId && { authorId: query.authorId }),
      ...(query.parentId !== undefined && {
        parentId: query.parentId || null,
      }),
      ...(query.search && {
        content: { contains: query.search, mode: 'insensitive' as const },
      }),
      ...this.dateRange('createdAt', query.createdAtFrom, query.createdAtTo),
      ...this.dateRange('updatedAt', query.updatedAtFrom, query.updatedAtTo),
    };

    const sortBy = new Set(['id', 'createdAt', 'updatedAt']).has(
      query.sortBy ?? '',
    )
      ? query.sortBy!
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
    const [data, total] = await this.prisma.$transaction([
      this.prisma.comment.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        include: { author: { select: { id: true, name: true, image: true } } },
      }),
      this.prisma.comment.count({ where }),
    ]);

    return {
      data,
      pagination: { total, totalPages: Math.ceil(total / limit), page, limit },
    };
  }

  async getCommentById(id: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: { author: { select: { id: true, name: true, image: true } } },
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    return comment;
  }

  async updateComment(id: string, authorId: string, payload: CommentUpdateDto) {
    const comment = await this.getCommentById(id);
    this.assertOwner(comment.authorId, authorId);

    const updated = await this.prisma.comment.update({
      where: { id },
      data: { content: payload.content },
    });

    return { id: updated.id, success: true };
  }

  async deleteComment(id: string, authorId: string) {
    const comment = await this.getCommentById(id);
    this.assertOwner(comment.authorId, authorId);

    await this.prisma.comment.delete({ where: { id } });
    return { id, success: true };
  }

  private async getResource(id: string) {
    const resource = await this.prisma.resource.findUnique({ where: { id } });
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  private async getParentComment(id: string, resourceId: string) {
    const parent = await this.prisma.comment.findUnique({ where: { id } });
    if (!parent || parent.resourceId !== resourceId) {
      throw new NotFoundException('Parent comment not found');
    }
    return parent;
  }

  private assertOwner(ownerId: string, authorId: string) {
    if (ownerId !== authorId) {
      throw new ForbiddenException('You cannot modify this comment');
    }
  }

  private dateRange(
    field: 'createdAt' | 'updatedAt',
    from?: string,
    to?: string,
  ) {
    if (!from && !to) return {};
    return {
      [field]: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    };
  }
}
