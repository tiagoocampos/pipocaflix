import { IsOptional, IsString } from 'class-validator';

export class DeleteAccountDto {
    // opcional porque conta do Google não tem senha; o service exige quando a conta tem uma
    @IsOptional()
    @IsString({ message: 'A senha deve ser um texto' })
    password?: string;
}