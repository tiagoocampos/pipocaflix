import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListDto } from './dto/create-list.dto';
import { AddListItemDto } from './dto/add-list-item.dto';

@Injectable()
export class ListsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, dto: CreateListDto) {
        const existing = await this.prisma.list.findUnique({
            where: { userId_name: { userId, name: dto.name } },
        });
        if (existing) {
            throw new ConflictException('Você já tem uma lista com esse nome');
        }

        return this.prisma.list.create({ data: { userId, name: dto.name } });
    }

    async findAll(userId: string) {
        const lists = await this.prisma.list.findMany({
            where: { userId },
            include: {
                _count: { select: { items: true } },
                // só os 4 primeiros itens, para a capa da lista
                items: { take: 4, include: { media: true } },
            },
            orderBy: { name: 'asc' },
        });

        // troca o _count por um campo itemsCount mais simples
        return lists.map((list) => ({
            id: list.id,
            name: list.name,
            itemsCount: list._count.items,
            items: list.items,
        }));
    }

    async findOne(userId: string, id: string) {
        const list = await this.prisma.list.findFirst({
            where: { id, userId },
            include: { items: { include: { media: true } } },
        });
        if (!list) {
            throw new NotFoundException('Lista não encontrada');
        }
        return list;
    }

    async rename(userId: string, id: string, dto: CreateListDto) {
        const list = await this.findOwnedList(userId, id);

        // só confere nome repetido se o nome realmente mudou
        if (list.name !== dto.name) {
            const sameName = await this.prisma.list.findUnique({
                where: { userId_name: { userId, name: dto.name } },
            });
            if (sameName) {
                throw new ConflictException('Você já tem uma lista com esse nome');
            }
        }

        return this.prisma.list.update({ where: { id }, data: { name: dto.name } });
    }

    async remove(userId: string, id: string) {
        await this.findOwnedList(userId, id);
        // os itens da lista são apagados junto (onDelete: Cascade no schema)
        await this.prisma.list.delete({ where: { id } });
        return { message: 'Lista apagada' };
    }

    async addItem(userId: string, id: string, dto: AddListItemDto) {
        await this.findOwnedList(userId, id);

        // upsert: cria o título se ainda não existir; se existir, não altera nada
        const media = await this.prisma.media.upsert({
            where: {
                tmdbId_mediaType: { tmdbId: dto.tmdbId, mediaType: dto.mediaType },
            },
            update: {},
            create: {
                tmdbId: dto.tmdbId,
                mediaType: dto.mediaType,
                title: dto.title,
                posterPath: dto.posterPath ?? null,
                releaseDate: dto.releaseDate ?? null,
            },
        });

        const existing = await this.prisma.listItem.findUnique({
            where: { listId_mediaId: { listId: id, mediaId: media.id } },
        });
        if (existing) {
            throw new ConflictException('Esse título já está na lista');
        }

        return this.prisma.listItem.create({
            data: { listId: id, mediaId: media.id },
            include: { media: true },
        });
    }

    async removeItem(userId: string, id: string, mediaId: string) {
        await this.findOwnedList(userId, id);

        const item = await this.prisma.listItem.findUnique({
            where: { listId_mediaId: { listId: id, mediaId } },
        });
        if (!item) {
            throw new NotFoundException('Título não está nessa lista');
        }

        await this.prisma.listItem.delete({
            where: { listId_mediaId: { listId: id, mediaId } },
        });
        return { message: 'Título removido da lista' };
    }

    // Procura a lista só entre as do usuário; se não achar, 404
    private async findOwnedList(userId: string, id: string) {
        const list = await this.prisma.list.findFirst({ where: { id, userId } });
        if (!list) {
            throw new NotFoundException('Lista não encontrada');
        }
        return list;
    }
}
