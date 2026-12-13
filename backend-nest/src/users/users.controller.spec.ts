import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

describe('UsersController', () => {
  let controller: UsersController;

  const usersServiceMock = {
    getUserPosts: jest.fn(),
    getUserComments: jest.fn(),
    getUserLikes: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersServiceMock }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(OptionalJwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getPosts chama o service com id, page, limit e quem está vendo', () => {
    controller.getPosts('u1', 2, 5, 'viewer');

    expect(usersServiceMock.getUserPosts).toHaveBeenCalledWith('u1', 2, 5, 'viewer');
  });

  it('getComments chama o service com id, page e limit', () => {
    controller.getComments('u1', 1, 10);

    expect(usersServiceMock.getUserComments).toHaveBeenCalledWith('u1', 1, 10);
  });

  it('getLikes chama o service com id, page, limit e quem está vendo', () => {
    controller.getLikes('u1', 3, 20, 'viewer');

    expect(usersServiceMock.getUserLikes).toHaveBeenCalledWith('u1', 3, 20, 'viewer');
  });
});
