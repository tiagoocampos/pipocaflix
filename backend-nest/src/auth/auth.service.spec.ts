import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as jwt from 'jsonwebtoken';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;

  // PrismaService falso, para não usar o banco de verdade
  const prismaMock = {
    user: { findUnique: jest.fn(), update: jest.fn(), create: jest.fn() },
  };

  const googleUser = { googleId: 'google-123', email: 'ana@test.com', name: 'Ana', avatarUrl: 'https://foto.test/ana.jpg' };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateGoogleUser', () => {
    it('should return the user found by googleId (updating only the photo)', async () => {
      const user = { id: '1', ...googleUser };
      prismaMock.user.findUnique.mockResolvedValueOnce(user);
      prismaMock.user.update.mockResolvedValue(user);

      const result = await service.validateGoogleUser(googleUser);

      expect(result).toBe(user);
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { avatarUrl: googleUser.avatarUrl },
      });
      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should link the googleId when the user is found by email', async () => {
      const userByEmail = { id: '2', email: googleUser.email, name: 'Ana', googleId: null };
      const updatedUser = { ...userByEmail, googleId: googleUser.googleId };
      prismaMock.user.findUnique
        .mockResolvedValueOnce(null) // por googleId
        .mockResolvedValueOnce(userByEmail); // por e-mail
      prismaMock.user.update.mockResolvedValue(updatedUser);

      const result = await service.validateGoogleUser(googleUser);

      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: '2' },
        data: { googleId: googleUser.googleId, avatarUrl: googleUser.avatarUrl },
      });
      expect(result).toBe(updatedUser);
      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should create a new user (without password) when nothing is found', async () => {
      const createdUser = { id: '3', ...googleUser };
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(createdUser);

      const result = await service.validateGoogleUser(googleUser);

      expect(prismaMock.user.create).toHaveBeenCalledWith({
        data: { googleId: 'google-123', email: 'ana@test.com', name: 'Ana', avatarUrl: 'https://foto.test/ana.jpg' },
      });
      expect(result).toBe(createdUser);
    });
  });

  describe('generateToken', () => {
    it('should put sub, email and name in the token', () => {
      process.env.JWT_SECRET = 'segredo-de-teste';

      const token = service.generateToken({ id: '1', email: 'ana@test.com', name: 'Ana' });
      const payload = jwt.verify(token, 'segredo-de-teste') as jwt.JwtPayload;

      expect(payload.sub).toBe('1');
      expect(payload.email).toBe('ana@test.com');
      expect(payload.name).toBe('Ana');
    });
  });

  describe('login', () => {
    it('should throw UnauthorizedException for a user without password (Google only)', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ id: '1', email: 'ana@test.com', name: 'Ana', password: null });

      await expect(service.login({ email: 'ana@test.com', password: 'qualquer' })).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
