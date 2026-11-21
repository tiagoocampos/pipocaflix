import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLibraryDto } from './dto/create-library-item.dto';
import { UpdateLibraryDto } from './dto/update-library.dto';
import { MediaType, Status } from '../generated/prisma/enums';

@Injectable()
export class LibraryService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, dto: CreateLibraryDto) {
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

        const existing = await this.prisma.libraryItem.findUnique({
            where: { userId_mediaId: { userId, mediaId: media.id } },
        });

        if (existing) {
            throw new ConflictException('Esse título já está na sua biblioteca');
        }

        return this.prisma.libraryItem.create({
            data: { userId, mediaId: media.id, status: dto.status },
            include: { media: true },
        });
    }

    findAll(userId: string, status?: string, favorite?: string, mediaType?: string) {
        const where: any = { userId };

        if (status) {
            if (!Object.values(Status).includes(status as Status)) {
                throw new BadRequestException('status inválido');
            }
            where.status = status;
        }

        if (favorite === 'true') {
            where.isFavorite = true;
        }

        if (mediaType) {
            if (!Object.values(MediaType).includes(mediaType as MediaType)) {
                throw new BadRequestException('mediaType inválido');
            }
            where.media = { mediaType };
        }

        return this.prisma.libraryItem.findMany({
            where,
            include: { media: true },
            orderBy: { updatedAt: 'desc' },
        });
    }

    async findByTitle(userId: string, mediaType: string, tmdbId: number) {
        if (!Object.values(MediaType).includes(mediaType as MediaType)) {
            throw new BadRequestException('mediaType inválido');
        }

        const item = await this.prisma.libraryItem.findFirst({
            where: { userId, media: { mediaType: mediaType as MediaType, tmdbId } },
            include: { media: true },
        });

        // devolve null quando o usuário não tem o título
        return item ?? null;
    }

    async update(userId: string, id: string, dto: UpdateLibraryDto) {
        await this.findOwnedItem(userId, id);

        return this.prisma.libraryItem.update({
            where: { id },
            data: {
                status: dto.status,
                isFavorite: dto.isFavorite,
                rating: dto.rating,
                comment: dto.comment,
            },
            include: { media: true },
        });
    }

    async remove(userId: string, id: string) {
        await this.findOwnedItem(userId, id);
        await this.prisma.libraryItem.delete({ where: { id } });
        return { message: 'Item removido da biblioteca' };
    }

    // Procura o item só entre os do usuário; se não achar, 404
    private async findOwnedItem(userId: string, id: string) {
        const item = await this.prisma.libraryItem.findFirst({ where: { id, userId } });
        if (!item) {
            throw new NotFoundException('Item não encontrado');
        }
        return item;
    }
}
