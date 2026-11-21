import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min, ValidateIf } from 'class-validator';
import { Status } from '../../generated/prisma/enums';

export class UpdateLibraryDto {
    @IsOptional()
    @IsEnum(Status, { message: 'status inválido' })
    status?: Status;

    @IsOptional()
    @IsBoolean({ message: 'isFavorite deve ser true ou false' })
    isFavorite?: boolean;

    // null limpa a nota; por isso só valida quando não é null
    @IsOptional()
    @ValidateIf((o) => o.rating !== null)
    @IsInt({ message: 'A nota deve ser um número inteiro' })
    @Min(1, { message: 'A nota mínima é 1' })
    @Max(10, { message: 'A nota máxima é 10' })
    rating?: number | null;

    @IsOptional()
    @IsString({ message: 'O comentário deve ser um texto' })
    comment?: string;
}
