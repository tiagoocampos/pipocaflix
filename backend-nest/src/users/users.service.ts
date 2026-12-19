import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
@Injectable()
export class UsersService {

  constructor(
    private prisma: PrismaService
  ) { }

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    })

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);


    try {
      const user = await this.prisma.user.create({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
          password: hashedPassword
        }, select: {
          id: true,
          name: true,
          email: true,
          createdAt: true

        }
      })

      return user;
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('User already exists');
      }

      throw error;
    }

  }


  async getMyProfile(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
        _count: {
          select: {
            posts: true,
            comments: true,
            likes: true,
            followers: true,
            following: true,
          }

        }
      }
    })

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;

  }

  async getPublicProfile(userId: string, viewerId?: string) {



    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        _count: {
          select: {
            posts: true,
            comments: true,
            likes: true,
            followers: true,
            following: true,
          }

        }
      }
    })

    if (!user) {
      throw new NotFoundException('Usuário não encontrado')
    }

    let isFollowing = false

    if (viewerId) {
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: viewerId,
            followingId: userId
          }
        }
      })

      isFollowing = follow !== null
    }




    return { ...user, isFollowing };
  }

  async getFollowers(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
    })

    if (!user) {
      throw new NotFoundException('Usuário não encontrado')
    }

    const followers = await this.prisma.follow.findMany({
      where: {
        followingId: userId
      },
      select: {
        follower: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          }
        }
      }

    })


    return followers.map(f => f.follower)

  }

  async getFollowing(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
    })

    if (!user) {
      throw new NotFoundException('Usuário não encontrado')
    }

    const following = await this.prisma.follow.findMany({
      where: {
        followerId: userId
      },
      select: {
        following: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          }
        }
      }

    })


    return following.map(f => f.following)
  }

  // ---------- atividade do usuário (posts, comentários e curtidas) ----------

  // mesmo formato de post usado em PostsService.findAll
  private postSelect = {
    id: true,
    content: true,
    imageUrl: true,
    createdAt: true,
    author: { select: { id: true, name: true, avatarUrl: true } },
    _count: { select: { likes: true, comments: true } },
  } as const;

  private checkPagination(page: number, limit: number) {
    if (page < 1) {
      throw new BadRequestException('page deve ser maior ou igual a 1');
    }
    if (limit < 1 || limit > 50) {
      throw new BadRequestException('limit deve ser entre 1 e 50');
    }
  }

  private async checkUserExists(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
  }

  // marca likedByMe em cada post (só consulta se tiver alguém logado)
  private async addLikedByMe<T extends { id: string }>(posts: T[], viewerId?: string) {
    let likedPosts: string[] = [];

    if (viewerId) {
      const myLikes = await this.prisma.like.findMany({
        where: {
          authorId: viewerId,
          postId: { in: posts.map((post) => post.id) },
        },
        select: { postId: true },
      });
      likedPosts = myLikes.map((like) => like.postId);
    }

    return posts.map((post) => ({
      ...post,
      likedByMe: likedPosts.includes(post.id),
    }));
  }

  // posts escritos pelo usuário
  async getUserPosts(userId: string, page: number, limit: number, viewerId?: string) {
    this.checkPagination(page, limit);
    await this.checkUserExists(userId);

    const where = { authorId: userId };

    const posts = await this.prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: this.postSelect,
    });
    const total = await this.prisma.post.count({ where });

    const items = await this.addLikedByMe(posts, viewerId);

    return { items, page, limit, total };
  }

  // comentários escritos pelo usuário (em posts ou em filmes/séries)
  async getUserComments(userId: string, page: number, limit: number) {
    this.checkPagination(page, limit);
    await this.checkUserExists(userId);

    const where = { authorId: userId };

    const items = await this.prisma.comment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        content: true,
        createdAt: true,
        post: { select: { id: true, content: true } },
        media: { select: { tmdbId: true, mediaType: true, title: true } },
      },
    });
    const total = await this.prisma.comment.count({ where });

    return { items, page, limit, total };
  }

  // posts que o usuário curtiu (a curtida mais recente primeiro)
  async getUserLikes(userId: string, page: number, limit: number, viewerId?: string) {
    this.checkPagination(page, limit);
    await this.checkUserExists(userId);

    const where = { authorId: userId };

    const likes = await this.prisma.like.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: { post: { select: this.postSelect } },
    });
    const total = await this.prisma.like.count({ where });

    const items = await this.addLikedByMe(
      likes.map((like) => like.post),
      viewerId,
    );

    return { items, page, limit, total };
  }

  async searchUsers(q: string) {
    const validateQuery = q?.trim();

    if (!validateQuery || validateQuery.length < 2) {
      throw new BadRequestException('A busca deve ter pelo menos 2 caracteres');
    }
    return this.prisma.user.findMany({
      where: {
        name: {
          contains: validateQuery,
          mode: 'insensitive',
        }
      }, select: {
        id: true,
        name: true,
        avatarUrl: true
      }, take: 20
    })




  }

  async changePassword(changePasswordDto: ChangePasswordDto, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }


    if (!user.password) {
      throw new BadRequestException('Sua conta usa login com Google e não tem senha');
    }

    const passwordMatches = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.password,
    );


    if (!passwordMatches) {
      throw new BadRequestException('Senha atual incorreta');
    }


    if (changePasswordDto.newPassword === changePasswordDto.currentPassword) {
      throw new BadRequestException('A nova senha não pode ser igual à senha atual');
    }

    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { message: 'Senha alterada com sucesso' };
  }

  async deleteAccount(userId: string, dto: DeleteAccountDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    
    if (user.password) {
      if (!dto?.password) {
        throw new BadRequestException('Informe sua senha');
      }

      const passwordMatches = await bcrypt.compare(dto.password, user.password);

      if (!passwordMatches) {
        throw new BadRequestException('Senha incorreta');
      }
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'Conta deletada com sucesso' };
  }

}
