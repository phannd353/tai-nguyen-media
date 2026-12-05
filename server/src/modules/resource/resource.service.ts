import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database';
import {
  ResourceBaseCreateDto,
  ResourceBaseUpdateDto,
  ResourceQueryDto,
} from './dto';

@Injectable()
export class ResourceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: Logger,
  ) {}

  async createResource(creatorId: string, payload: ResourceBaseCreateDto) {
    try {
      const resource = await this.prisma.resource.create({
        data: {
          title: payload.title,
          slug: payload.slug,
          description: payload.description,
          price: payload.price,
          thumbnail: payload.thumbnail,
          media: payload.media,
          creatorId,
          categoryId: payload.categoryId,
        },
      });
      return { id: resource.id, success: true };
    } catch (error) {
      this.throwConflictForUniqueConstraint(error);
      throw error;
    }
  }

  async getResources(query: ResourceQueryDto) {
    return this.findResources(query);
  }

  async getAllResources(query: ResourceQueryDto) {
    return this.findResources(query);
  }

  async findResourceByIdOrSlug(identifier: string) {
    const include = {
      creator: { select: { id: true, name: true, image: true } },
      category: true,
    };
    const resource = this.isUuid(identifier)
      ? await this.prisma.resource.findUnique({
          where: { id: identifier },
          include,
        })
      : await this.prisma.resource.findUnique({
          where: { slug: identifier },
          include,
        });

    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  async updateResource(id: string, payload: ResourceBaseUpdateDto) {
    await this.getResource(id);
    try {
      const resource = await this.prisma.resource.update({
        where: { id },
        data: {
          title: payload.title,
          slug: payload.slug,
          description: payload.description,
          price: payload.price,
          thumbnail: payload.thumbnail,
          media: payload.media,
          categoryId: payload.categoryId,
          views: payload.views,
          likes: payload.likes,
        },
      });
      return { id: resource.id, success: true };
    } catch (error) {
      this.throwConflictForUniqueConstraint(error);
      throw error;
    }
  }

  async deleteResource(id: string, creatorId: string) {
    const resource = await this.getResource(id);
    if (resource.creatorId !== creatorId) {
      throw new ForbiddenException('You cannot delete this resource');
    }
    await this.prisma.resource.delete({ where: { id } });
    return { id, success: true };
  }

  private async getResource(id: string) {
    const resource = await this.prisma.resource.findUnique({ where: { id } });
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  private async findResources(query: ResourceQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const where = {
      ...(query.creatorId && { creatorId: query.creatorId }),
      ...(query.categoryIds?.length && {
        categoryId: { in: query.categoryIds },
      }),
      ...(query.search && {
        OR: [
          { title: { contains: query.search, mode: 'insensitive' as const } },
          { slug: { contains: query.search, mode: 'insensitive' as const } },
          {
            description: {
              contains: query.search,
              mode: 'insensitive' as const,
            },
          },
        ],
      }),
      ...this.dateRange('createdAt', query.createdAtFrom, query.createdAtTo),
      ...this.dateRange('updatedAt', query.updatedAtFrom, query.updatedAtTo),
    };
    const sortFields = new Set([
      'id',
      'title',
      'slug',
      'price',
      'views',
      'likes',
      'createdAt',
      'updatedAt',
    ]);
    const sortBy = sortFields.has(query.sortBy ?? '')
      ? query.sortBy!
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
    const [data, total] = await this.prisma.$transaction([
      this.prisma.resource.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          creator: { select: { id: true, name: true, image: true } },
          category: true,
        },
      }),
      this.prisma.resource.count({ where }),
    ]);
    return {
      data,
      pagination: { total, totalPages: Math.ceil(total / limit), page, limit },
    };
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

  private throwConflictForUniqueConstraint(error: unknown): void {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Resource title or slug already exists');
    }
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }
}
