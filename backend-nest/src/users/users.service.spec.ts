import { Test } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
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