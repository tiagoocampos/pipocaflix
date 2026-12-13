import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
    constructor(private prisma: PrismaService) { }

    async create(authorId: string, dto: CreateCommentDto) {
        const postExists = await this.prisma.post.findUnique({
            where: {
                id: dto.postId
            }
        })

        if (!postExists) {
            throw new NotFoundException('Post não encontrado');
        }

        return this.prisma.comment.create({
            data: {
                postId: dto.postId,
                content: dto.content,
                authorId: authorId
            }, select: {
                id: true,
                content: true,
                createdAt: true,
                author: { select: { id: true, name: true, avatarUrl: true } },
            },
        })
    }

    async findByPostId(postId: string) {
        if (!postId) {
            throw new BadRequestException('postId é obrigatório');
        }

        const postExists = await this.prisma.post.findUnique({
            where: {
                id: postId
            }
        })

        if (!postExists) {
            throw new NotFoundException('Post não encontrado');
        }

        return this.prisma.comment.findMany({
            where: {
                postId: postId
            },
            orderBy: {
                createdAt: 'asc',
            },
            select: {
                id: true,
                content: true,
                createdAt: true,
                author: { select: { id: true, name: true, avatarUrl: true } },
            },
        })
    }

    async editComment(commentId: string, userId: string, content: string) {
        const commentExists = await this.prisma.comment.findUnique({
            where: {
                id: commentId
            }
        })

        if (!commentExists) {
            throw new NotFoundException('Comentário não encontrado')
        }

        if (commentExists.authorId !== userId) {
            throw new ForbiddenException('Você só pode editar os seus próprios comentários')
        }

        return this.prisma.comment.update({
            where: {
                id: commentId
            }, data: {
                content: content
            }, select: {
                id: true,
                content: true,
                createdAt: true,
                updatedAt: true
            }
        })
    }

    async deleteComment(commentId: string, userId: string) {
        const commentExists = await this.prisma.comment.findUnique({
            where: {
                id: commentId
            }
        })

        if (!commentExists) {
            throw new NotFoundException('Comentário não encontrado')
        }

        if (commentExists.authorId !== userId) {
            throw new ForbiddenException('Ação não permitida')
        }

        await this.prisma.comment.delete({
            where: {
                id: commentId
            }
        })

        return { message: 'Comentário deletado com sucesso' }
    }
}
