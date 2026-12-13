import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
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

}
