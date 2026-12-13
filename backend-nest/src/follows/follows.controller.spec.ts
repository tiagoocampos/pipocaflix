import { Test, TestingModule } from '@nestjs/testing';
import { FollowsController } from './follows.controller';
import { FollowsService } from './follows.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

describe('FollowsController', () => {
  let controller: FollowsController;

  const followsServiceMock = {
    toggleFollow: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FollowsController],
      providers: [{ provide: FollowsService, useValue: followsServiceMock }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<FollowsController>(FollowsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('chama o service com o userId do token e o targetId da URL', async () => {
    followsServiceMock.toggleFollow.mockResolvedValue({ following: true, followers: 1 });

    const result = await controller.toggleFollow('user-1', 'user-2');

    expect(followsServiceMock.toggleFollow).toHaveBeenCalledWith('user-1', 'user-2');
    expect(result).toEqual({ following: true, followers: 1 });
  });
});