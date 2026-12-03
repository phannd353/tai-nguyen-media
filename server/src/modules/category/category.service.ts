import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database';
import { CategoryCreateDto, CategoryQueryDto, CategoryUpdateDto } from './dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async createCategory(payload: CategoryCreateDto) {
    try {
      const category = await this.prisma.category.create({ data: payload });
      return { id: category.id, success: true };
    } catch (error) {
      this.throwConflictForUniqueConstraint(error);
      throw error;
    }
  }

  async getCategories(query: CategoryQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const where = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' as const } },
            { slug: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const sortBy = new Set([
      'id',
      'name',
      'slug',
      'createdAt',
      'updatedAt',
    ]).has(query.sortBy ?? '')
      ? query.sortBy!
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    const [data, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.category.count({ where }),
    ]);

    return {
      data,
      pagination: { total, totalPages: Math.ceil(total / limit), page, limit },
    };
  }

  async getCategoryByIdOrSlug(identifier: string) {
    const category = this.isUuid(identifier)
      ? await this.prisma.category.findUnique({ where: { id: identifier } })
      : await this.prisma.category.findUnique({ where: { slug: identifier } });

    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async updateCategory(id: string, payload: CategoryUpdateDto) {
    await this.getCategory(id);

    try {
      const category = await this.prisma.category.update({
        where: { id },
        data: payload,
      });
      return { id: category.id, success: true };
    } catch (error) {
      this.throwConflictForUniqueConstraint(error);
      throw error;
    }
  }

  async deleteCategory(id: string) {
    await this.getCategory(id);
    await this.prisma.category.delete({ where: { id } });
    return { id, success: true };
  }

  private async getCategory(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  private throwConflictForUniqueConstraint(error: unknown): void {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Category name or slug already exists');
    }
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }
}
