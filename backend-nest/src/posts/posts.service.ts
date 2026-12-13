import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) { }

  // authorId vem do usuário logado (token), não do corpo da requisição
  async create(authorId: string, createPostDto: CreatePostDto) {
    return this.prisma.post.create({
      data: {
        content: createPostDto.content,
        imageUrl: createPostDto.imageUrl ?? null,
        authorId,
      },
      select: {
        id: true,
        content: true,
        authorId: true,
        createdAt: true,
        imageUrl: true,
      },
    });
  }

  // lista todos os posts, do mais novo para o mais antigo
  async findAll(userId?: string) {
    const posts = await this.prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        imageUrl: true,
        createdAt: true,
        // dados do autor (sem email nem senha)
        author: {
          select: { id: true, name: true, avatarUrl: true },
        },
        // quantidade de curtidas e comentários
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });

    let likedPosts: string[] = [];

    if (userId) {
      const myLikes = await this.prisma.like.findMany({
        where: {
          authorId: userId,
          postId: { in: posts.map(post => post.id) }
        }, select: { postId: true }
      })
      likedPosts = myLikes.map((like) => like.postId);
    }

    return posts.map((post) => ({
      ...post,
      likedByMe: likedPosts.includes(post.id),
    }));
  }

  // feed: posts de quem eu sigo + os meus, com paginação
  async getFeed(userId: string, page: number, limit: number) {
    if (page < 1) {
      throw new BadRequestException('page deve ser maior ou igual a 1');
    }
    if (limit < 1 || limit > 50) {
      throw new BadRequestException('limit deve ser entre 1 e 50');
    }

    // 1) quem eu sigo
    const follows = await this.prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const authorIds = follows.map((follow) => follow.followingId);

    // 2) eu mesmo também entro na lista
    authorIds.push(userId);

    const where = { authorId: { in: authorIds } };

    const posts = await this.prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        content: true,
        imageUrl: true,
        createdAt: true,
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    // total com o mesmo filtro, para o front saber quantas páginas existem
    const total = await this.prisma.post.count({ where });

    // quais desses posts eu curti
    const myLikes = await this.prisma.like.findMany({
      where: {
        authorId: userId,
        postId: { in: posts.map((post) => post.id) },
      },
      select: { postId: true },
    });
    const likedPosts = myLikes.map((like) => like.postId);

    const items = posts.map((post) => ({
      ...post,
      likedByMe: likedPosts.includes(post.id),
    }));

    return { items, page, limit, total };
  }

  async findOne(id: string, userId?: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        content: true,
        imageUrl: true,
        createdAt: true,
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    let likedByMe = false;

    if (userId) {
      const like = await this.prisma.like.findUnique({
        where: { postId_authorId: { postId: id, authorId: userId } },
      })

      likedByMe = like !== null;
    }

    return { ...post, likedByMe };
  }

  async update(userId: string, id: string, updatePostDto: UpdatePostDto) {
    // só acha se o post existe E é do usuário logado
    const post = await this.prisma.post.findFirst({
      where: { id, authorId: userId },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    // só atualiza os campos que vieram na requisição
    const { content, imageUrl } = updatePostDto;

    return this.prisma.post.update({
      where: { id },
      data: {
        ...(content === undefined ? {} : { content }),
        ...(imageUrl === undefined ? {} : { imageUrl }),
      },
      select: {
        id: true,
        content: true,
        imageUrl: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async remove(userId: string, id: string) {
    const post = await this.prisma.post.findFirst({
      where: { id, authorId: userId },
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    await this.prisma.post.delete({ where: { id } });

    return { message: 'Post deletado com sucesso!' };
  }

  async like(userId: string, postId: string) {
    const postExists = await this.prisma.post.findFirst({
      where: { id: postId },
    })

    if (!postExists) {
      throw new NotFoundException('Post não encontrado');
    }

    const likeExists = await this.prisma.like.findFirst({
      where: { authorId: userId, postId }
    })

    let liked: boolean;

    if (likeExists) {
      await this.prisma.like.delete({ where: { id: likeExists.id } });
      liked = false;
    } else {
      await this.prisma.like.create({ data: { postId, authorId: userId } });
      liked = true;
    }


    const likes = await this.prisma.like.count({ where: { postId } });

    let message: string;

    if (liked) {
      message = 'Post curtido com sucesso!';
    } else {
      message = 'Curtida removida com sucesso!';
    }

    return { liked, message, likes };
  }



}
