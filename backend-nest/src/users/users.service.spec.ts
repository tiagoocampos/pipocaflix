import { Test } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  const prismaMock = {
    user: { findUnique: jest.fn(), create: jest.fn() },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(UsersService);
  });

  const dto = { name: 'Tiago', email: 'tiago@email.com', password: 'Senha@123' };

  it('cria o usuário e salva a senha com hash', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({ id: 1, name: dto.name, email: dto.email });

    await service.create(dto);

    const data = prismaMock.user.create.mock.calls[0][0].data;
    expect(data.password).not.toBe(dto.password);
  });

  it('lança Conflict se o email já existe', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 1 });

    await expect(service.create(dto)).rejects.toThrow(ConflictException);
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });
});
describe('UsersService - atividade do usuário', () => {
  let service: UsersService;
  const prismaMock = {
    user: { findUnique: jest.fn() },
    post: { findMany: jest.fn(), count: jest.fn() },
    comment: { findMany: jest.fn(), count: jest.fn() },
    like: { findMany: jest.fn(), count: jest.fn() },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();

    service = module.get(UsersService);

    prismaMock.user.findUnique.mockResolvedValue({ id: 'u1' });
    prismaMock.post.findMany.mockResolvedValue([]);
    prismaMock.post.count.mockResolvedValue(0);
    prismaMock.comment.findMany.mockResolvedValue([]);
    prismaMock.comment.count.mockResolvedValue(0);
    prismaMock.like.findMany.mockResolvedValue([]);
    prismaMock.like.count.mockResolvedValue(0);
  });

  describe('getUserPosts', () => {
    it('busca só os posts do usuário, com skip e take', async () => {
      await service.getUserPosts('u1', 2, 10);

      const args = prismaMock.post.findMany.mock.calls[0][0];
      expect(args.where).toStrictEqual({ authorId: 'u1' });
      expect(args.skip).toBe(10);
      expect(args.take).toBe(10);
      expect(args.orderBy).toStrictEqual({ createdAt: 'desc' });
    });

    it('devolve { items, page, limit, total } e marca likedByMe', async () => {
      prismaMock.post.findMany.mockResolvedValue([{ id: 'p1' }, { id: 'p2' }]);
      prismaMock.post.count.mockResolvedValue(2);
      prismaMock.like.findMany.mockResolvedValue([{ postId: 'p2' }]);

      const result = await service.getUserPosts('u1', 1, 10, 'viewer');

      expect(result).toStrictEqual({
        items: [
          { id: 'p1', likedByMe: false },
          { id: 'p2', likedByMe: true },
        ],
        page: 1,
        limit: 10,
        total: 2,
      });
    });

    it('visitante (sem token) não consulta curtidas', async () => {
      prismaMock.post.findMany.mockResolvedValue([{ id: 'p1' }]);

      const result = await service.getUserPosts('u1', 1, 10);

      expect(prismaMock.like.findMany).not.toHaveBeenCalled();
      expect(result.items[0].likedByMe).toBe(false);
    });

    it('lança NotFound se o usuário não existe', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.getUserPosts('x', 1, 10)).rejects.toThrow(NotFoundException);
    });

    it('lança BadRequest para page ou limit inválidos', async () => {
      await expect(service.getUserPosts('u1', 0, 10)).rejects.toThrow(BadRequestException);
      await expect(service.getUserPosts('u1', 1, 51)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getUserComments', () => {
    it('busca só os comentários do usuário e devolve a paginação', async () => {
      prismaMock.comment.findMany.mockResolvedValue([{ id: 'c1' }]);
      prismaMock.comment.count.mockResolvedValue(11);

      const result = await service.getUserComments('u1', 2, 5);

      const args = prismaMock.comment.findMany.mock.calls[0][0];
      expect(args.where).toStrictEqual({ authorId: 'u1' });
      expect(args.skip).toBe(5);
      expect(args.take).toBe(5);
      expect(result).toStrictEqual({ items: [{ id: 'c1' }], page: 2, limit: 5, total: 11 });
    });

    it('lança NotFound se o usuário não existe', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.getUserComments('x', 1, 10)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getUserLikes', () => {
    it('devolve os posts curtidos pelo usuário', async () => {
      prismaMock.like.findMany
        .mockResolvedValueOnce([{ post: { id: 'p1' } }]) // curtidas do usuário
        .mockResolvedValueOnce([{ postId: 'p1' }]); // curtidas de quem está vendo
      prismaMock.like.count.mockResolvedValue(1);

      const result = await service.getUserLikes('u1', 1, 10, 'viewer');

      const args = prismaMock.like.findMany.mock.calls[0][0];
      expect(args.where).toStrictEqual({ authorId: 'u1' });
      expect(result).toStrictEqual({
        items: [{ id: 'p1', likedByMe: true }],
        page: 1,
        limit: 10,
        total: 1,
      });
    });

    it('lança BadRequest para limit inválido', async () => {
      await expect(service.getUserLikes('u1', 1, 0)).rejects.toThrow(BadRequestException);
    });
  });
});
