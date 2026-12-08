import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service';
import { PrismaService } from '../prisma/prisma.service';

const prismaMock = {
  comment: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

describe('CommentsService', () => {
  let service: CommentsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [CommentsService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  describe('editComment', () => {
    it('should update the comment when it belongs to the user', async () => {
      prismaMock.comment.findUnique.mockResolvedValue({ id: 'c1', authorId: 'user-1' });
      prismaMock.comment.update.mockResolvedValue({ id: 'c1', content: 'Novo' });

      await expect(service.editComment('c1', 'user-1', 'Novo')).resolves.toStrictEqual({
        id: 'c1',
        content: 'Novo',
      });
    });

    it('should throw ForbiddenException and NOT update a comment from another user', async () => {
      prismaMock.comment.findUnique.mockResolvedValue({ id: 'c1', authorId: 'user-1' });

      await expect(service.editComment('c1', 'outro-user', 'Hack')).rejects.toThrow(
        ForbiddenException,
      );
      expect(prismaMock.comment.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when the comment does not exist', async () => {
      prismaMock.comment.findUnique.mockResolvedValue(null);

      await expect(service.editComment('nao-existe', 'user-1', 'Oi')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
