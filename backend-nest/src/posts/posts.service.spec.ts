import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PostsService } from './posts.service';
import { PrismaService } from '../prisma/prisma.service';

const prismaMock = {
  post: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  follow: {
    findMany: jest.fn(),
  },
  like: {
    findMany: jest.fn(),
  },
};

describe('PostsService', () => {
  let service: PostsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [PostsService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();

    service = module.get<PostsService>(PostsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getFeed', () => {
    beforeEach(() => {
      prismaMock.follow.findMany.mockResolvedValue([]);
      prismaMock.post.findMany.mockResolvedValue([]);
      prismaMock.post.count.mockResolvedValue(0);
      prismaMock.like.findMany.mockResolvedValue([]);
    });

    it('should include the user own id and the followed ids as authors', async () => {
      prismaMock.follow.findMany.mockResolvedValue([
        { followingId: 'amigo-1' },
        { followingId: 'amigo-2' },
      ]);

      await service.getFeed('user-1', 1, 10);

      const args = prismaMock.post.findMany.mock.calls[0][0];
      expect(args.where.authorId.in).toEqual(
        expect.arrayContaining(['user-1', 'amigo-1', 'amigo-2']),
      );
      expect(args.where.authorId.in).toHaveLength(3);
    });

    it('should use only the user own id when following nobody', async () => {
      await service.getFeed('user-1', 1, 10);

      const args = prismaMock.post.findMany.mock.calls[0][0];
      expect(args.where.authorId.in).toStrictEqual(['user-1']);
    });

    it('should apply the right skip and take', async () => {
      await service.getFeed('user-1', 2, 10);

      const args = prismaMock.post.findMany.mock.calls[0][0];
      expect(args.skip).toBe(10);
      expect(args.take).toBe(10);
      expect(args.orderBy).toStrictEqual({ createdAt: 'desc' });
    });

    it('should count the total with the same where', async () => {
      await service.getFeed('user-1', 1, 10);

      const findArgs = prismaMock.post.findMany.mock.calls[0][0];
      expect(prismaMock.post.count).toHaveBeenCalledWith({ where: findArgs.where });
    });

    it('should mark likedByMe only on the posts the user liked', async () => {
      prismaMock.post.findMany.mockResolvedValue([{ id: 'p1' }, { id: 'p2' }]);
      prismaMock.like.findMany.mockResolvedValue([{ postId: 'p2' }]);

      const result = await service.getFeed('user-1', 1, 10);

      expect(result.items).toStrictEqual([
        { id: 'p1', likedByMe: false },
        { id: 'p2', likedByMe: true },
      ]);
    });

    it('should return { items, page, limit, total }', async () => {
      prismaMock.post.findMany.mockResolvedValue([{ id: 'p1' }]);
      prismaMock.post.count.mockResolvedValue(23);

      const result = await service.getFeed('user-1', 1, 10);

      expect(result).toStrictEqual({
        items: [{ id: 'p1', likedByMe: false }],
        page: 1,
        limit: 10,
        total: 23,
      });
    });

    it('should throw BadRequestException when page is less than 1', async () => {
      await expect(service.getFeed('user-1', 0, 10)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when limit is less than 1 or more than 50', async () => {
      await expect(service.getFeed('user-1', 1, 0)).rejects.toThrow(BadRequestException);
      await expect(service.getFeed('user-1', 1, 100)).rejects.toThrow(BadRequestException);
    });
  });
});
