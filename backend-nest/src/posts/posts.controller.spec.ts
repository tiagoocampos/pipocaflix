import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PostsService } from './posts.service';
import { PrismaService } from '../prisma/prisma.service';
import { PostsController } from './posts.controller';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

// o UpdatePostDto usa @nestjs/mapped-types (ESM), que o Jest não consegue carregar
jest.mock('./dto/update-post.dto', () => ({ UpdatePostDto: class {} }));

// "Prisma falso": cada função é um espião que a gente controla
const prismaMock = {
  post: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  like: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
  },
};

describe('PostsService unit tests', () => {
  let sut: PostsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    sut = module.get<PostsService>(PostsService);
  });

  it('should be defined', () => {
    expect(sut).toBeDefined();
  });

  describe('create', () => {
    it('should create the post with the author from the token', async () => {
      prismaMock.post.create.mockResolvedValue({ id: 'p1' });

      const result = await sut.create('user-1', { content: 'Meu post' });

      expect(result).toStrictEqual({ id: 'p1' });
      const args = prismaMock.post.create.mock.calls[0][0];
      expect(args.data).toStrictEqual({
        content: 'Meu post',
        imageUrl: null,
        authorId: 'user-1',
      });
    });

    it('should save the imageUrl when it is sent', async () => {
      prismaMock.post.create.mockResolvedValue({ id: 'p1' });

      await sut.create('user-1', { content: 'Oi', imageUrl: 'https://site.com/a.png' });

      const args = prismaMock.post.create.mock.calls[0][0];
      expect(args.data.imageUrl).toBe('https://site.com/a.png');
    });
  });

  describe('findAll', () => {
    it('should list newest posts first', async () => {
      prismaMock.post.findMany.mockResolvedValue([{ id: 'p1' }]);

      const result = await sut.findAll();

      expect(result).toStrictEqual([{ id: 'p1', likedByMe: false }]);
      const args = prismaMock.post.findMany.mock.calls[0][0];
      expect(args.orderBy).toStrictEqual({ createdAt: 'desc' });
    });

    it('should return an empty list (and not throw) when there are no posts', async () => {
      prismaMock.post.findMany.mockResolvedValue([]);

      await expect(sut.findAll()).resolves.toStrictEqual([]);
    });

    it('should not expose email or password of the author', async () => {
      prismaMock.post.findMany.mockResolvedValue([]);

      await sut.findAll();

      const authorSelect = prismaMock.post.findMany.mock.calls[0][0].select.author.select;
      expect(authorSelect).toStrictEqual({ id: true, name: true, avatarUrl: true });
    });
  });

  describe('findOne', () => {
    it('should return the post', async () => {
      prismaMock.post.findUnique.mockResolvedValue({ id: 'p1' });

      await expect(sut.findOne('p1')).resolves.toStrictEqual({ id: 'p1', likedByMe: false });
    });

    it('should mark likedByMe when the logged user liked the post', async () => {
      prismaMock.post.findUnique.mockResolvedValue({ id: 'p1' });
      prismaMock.like.findUnique.mockResolvedValue({ postId: 'p1' });

      await expect(sut.findOne('p1', 'user-1')).resolves.toStrictEqual({ id: 'p1', likedByMe: true });
    });

    it('should throw NotFoundException when the post does not exist', async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      await expect(sut.findOne('nao-existe')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should look for the post by id AND author', async () => {
      prismaMock.post.findFirst.mockResolvedValue({ id: 'p1' });
      prismaMock.post.update.mockResolvedValue({ id: 'p1' });

      await sut.update('user-1', 'p1', { content: 'Novo texto' });

      expect(prismaMock.post.findFirst).toHaveBeenCalledWith({
        where: { id: 'p1', authorId: 'user-1' },
      });
    });

    it('should throw NotFoundException and NOT update when the post is not from the user', async () => {
      prismaMock.post.findFirst.mockResolvedValue(null);

      await expect(sut.update('outro-user', 'p1', { content: 'Hack' })).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.post.update).not.toHaveBeenCalled();
    });

    it('should update only the fields that were sent', async () => {
      prismaMock.post.findFirst.mockResolvedValue({ id: 'p1' });
      prismaMock.post.update.mockResolvedValue({ id: 'p1' });

      await sut.update('user-1', 'p1', { content: 'Novo texto' });

      const args = prismaMock.post.update.mock.calls[0][0];
      expect(args.data).toStrictEqual({ content: 'Novo texto' });
    });
  });

  describe('remove', () => {
    it('should delete the post when it belongs to the user', async () => {
      prismaMock.post.findFirst.mockResolvedValue({ id: 'p1' });
      prismaMock.post.delete.mockResolvedValue({ id: 'p1' });

      const result = await sut.remove('user-1', 'p1');

      expect(prismaMock.post.findFirst).toHaveBeenCalledWith({
        where: { id: 'p1', authorId: 'user-1' },
      });
      expect(prismaMock.post.delete).toHaveBeenCalledWith({ where: { id: 'p1' } });
      expect(result).toStrictEqual({ message: 'Post deletado com sucesso!' });
    });

    it('should throw NotFoundException and NOT delete when the post is not from the user', async () => {
      prismaMock.post.findFirst.mockResolvedValue(null);

      await expect(sut.remove('outro-user', 'p1')).rejects.toThrow(NotFoundException);
      expect(prismaMock.post.delete).not.toHaveBeenCalled();
    });
  });
});
describe('PostsController', () => {
  let controller: PostsController;

  const postsServiceMock = { getFeed: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [{ provide: PostsService, useValue: postsServiceMock }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(OptionalJwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PostsController>(PostsController);
  });

  it('feed should call postsService.getFeed with userId, page and limit', async () => {
    postsServiceMock.getFeed.mockResolvedValue({ items: [], page: 2, limit: 5, total: 0 });

    const result = await controller.getFeed('user-1', 2, 5);

    expect(postsServiceMock.getFeed).toHaveBeenCalledWith('user-1', 2, 5);
    expect(result).toStrictEqual({ items: [], page: 2, limit: 5, total: 0 });
  });
});
