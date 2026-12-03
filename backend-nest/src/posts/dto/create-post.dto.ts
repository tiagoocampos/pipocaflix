import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

// authorId não entra aqui: vem do usuário logado, não do corpo da requisição
export class CreatePostDto {
    @IsString({ message: 'O conteúdo do post deve ser um texto' })
    @IsNotEmpty({ message: 'O conteúdo do post não pode ser vazio' })
    @MaxLength(2000, { message: 'O conteúdo do post não pode ter mais de 2000 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    content!: string;

    @IsOptional()
    @IsString({ message: 'A URL da imagem deve ser um texto' })
    @IsUrl({}, { message: 'A URL da imagem deve ser uma URL válida' })
    @MaxLength(500, { message: 'A URL da imagem não pode ter mais de 500 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    imageUrl?: string;
}
