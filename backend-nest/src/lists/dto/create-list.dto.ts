import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// Usado para criar e para renomear uma lista
export class CreateListDto {
    @IsString({ message: 'O nome deve ser um texto' })
    @IsNotEmpty({ message: 'O nome não pode ser vazio' })
    @MaxLength(60, { message: 'O nome pode ter no máximo 60 caracteres' })
    name!: string;
}
