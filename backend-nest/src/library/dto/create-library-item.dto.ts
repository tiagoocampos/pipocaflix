import { IsDateString, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { MediaType, Status } from '../../generated/prisma/enums';

export class CreateLibraryDto {
    @IsInt({ message: 'O tmdbId deve ser um número inteiro' })
    tmdbId!: number;

    @IsEnum(MediaType, { message: 'mediaType deve ser MOVIE ou SERIES' })
    mediaType!: MediaType;

    @IsString({ message: 'O título deve ser um texto' })
    title!: string;

    @IsOptional()
    @IsString({ message: 'O posterPath deve ser um texto' })
    posterPath?: string;

    @IsOptional()
    @IsDateString({}, { message: 'releaseDate deve ser uma data, ex: 1999-03-31' })
    releaseDate?: string;

    @IsEnum(Status, { message: 'status inválido' })
    status!: Status;
}