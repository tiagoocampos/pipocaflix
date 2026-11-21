import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
    constructor(private prisma: PrismaService) { }

    async getStats(userId: string) {
        // busca os itens do usuário e conta em JavaScript simples
        const items = await this.prisma.libraryItem.findMany({
            where: { userId },
            include: { media: true },
        });

        // começa com tudo zerado para sempre devolver todas as chaves
        const byStatus = { WANT_TO_WATCH: 0, WATCHING: 0, WATCHED: 0, DROPPED: 0 };
        const byMediaType = { MOVIE: 0, SERIES: 0 };
        let favorites = 0;
        let ratingSum = 0;
        let ratingCount = 0;

        for (const item of items) {
            byStatus[item.status]++;
            byMediaType[item.media.mediaType]++;
            if (item.isFavorite) {
                favorites++;
            }
            if (item.rating !== null) {
                ratingSum += item.rating;
                ratingCount++;
            }
        }

        return {
            total: items.length,
            byStatus,
            byMediaType,
            favorites,
            // null quando não há nenhuma nota
            averageRating: ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : null,
        };
    }
}
