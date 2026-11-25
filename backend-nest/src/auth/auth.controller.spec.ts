// O @nestjs/passport é só ESM e o Jest não consegue carregá-lo.
// Nos testes, trocamos o AuthGuard por uma classe vazia.
jest.mock('@nestjs/passport', () => ({ AuthGuard: () => class {} }));

import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  // AuthService falso: só precisamos do generateToken aqui
  const authServiceMock = { generateToken: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authServiceMock }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('googleCallback', () => {
    it('should redirect to the frontend with the token', () => {
      process.env.FRONTEND_URL = 'http://localhost:5173';
      authServiceMock.generateToken.mockReturnValue('token-falso');
      const req = { user: { id: '1', email: 'ana@test.com', name: 'Ana' } };
      const res = { redirect: jest.fn() };

      controller.googleCallback(req, res);

      expect(authServiceMock.generateToken).toHaveBeenCalledWith(req.user);
      expect(res.redirect).toHaveBeenCalledWith('http://localhost:5173/auth/callback?token=token-falso');
    });
  });
});
