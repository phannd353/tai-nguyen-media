import { Logger } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResourceService } from './resource.service';

describe('ResourceService', () => {
  let service: ResourceService;
  let prisma: {
    resource: {
      create: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prisma = {
      resource: {
        create: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        count: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      $transaction: vi.fn(),
    };
    service = new ResourceService(prisma as never, new Logger());
  });

  it('creates a resource for the authenticated creator', async () => {
    prisma.resource.create.mockResolvedValue({ id: 'resource-id' });

    const result = await service.createResource('creator-id', {
      title: 'A resource',
      slug: 'a-resource',
      description: 'Description',
      price: 12.5,
      media: ['https://example.com/media.mp4'],
    });

    expect(prisma.resource.create).toHaveBeenCalledWith({
      data: {
        title: 'A resource',
        slug: 'a-resource',
        description: 'Description',
        price: 12.5,
        thumbnail: undefined,
        media: ['https://example.com/media.mp4'],
        creatorId: 'creator-id',
        categoryId: undefined,
      },
    });
    expect(result).toEqual({ id: 'resource-id', success: true });
  });

  it('returns filtered resources with pagination metadata', async () => {
    const resources = [{ id: 'resource-id' }];
    prisma.resource.findMany.mockReturnValue('find-many');
    prisma.resource.count.mockReturnValue('count');
    prisma.$transaction.mockResolvedValue([resources, 11]);

    const result = await service.getResources({
      page: 2,
      limit: 5,
      search: 'nestjs',
      sortBy: 'title',
      sortOrder: 'asc',
    });

    expect(prisma.resource.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            { title: { contains: 'nestjs', mode: 'insensitive' } },
            { slug: { contains: 'nestjs', mode: 'insensitive' } },
            { description: { contains: 'nestjs', mode: 'insensitive' } },
          ],
        }),
        orderBy: { title: 'asc' },
        skip: 5,
        take: 5,
      }),
    );
    expect(result).toEqual({
      data: resources,
      pagination: { total: 11, totalPages: 3, page: 2, limit: 5 },
    });
  });

  it('updates the resource price', async () => {
    prisma.resource.findUnique.mockResolvedValue({ id: 'resource-id' });
    prisma.resource.update.mockResolvedValue({ id: 'resource-id' });

    await service.updateResource('resource-id', {
      price: 24.5,
      media: ['https://example.com/updated-media.mp4'],
    });

    expect(prisma.resource.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'resource-id' },
        data: expect.objectContaining({
          price: 24.5,
          media: ['https://example.com/updated-media.mp4'],
        }),
      }),
    );
  });

  it('rejects deleting a resource owned by another creator', async () => {
    prisma.resource.findUnique.mockResolvedValue({
      id: 'resource-id',
      creatorId: 'different-creator',
    });

    await expect(
      service.deleteResource('resource-id', 'creator-id'),
    ).rejects.toThrow('You cannot delete this resource');
    expect(prisma.resource.delete).not.toHaveBeenCalled();
  });
});
