import { Transform } from 'class-transformer';
import {
    IsEmail,
    IsNotEmpty,
    IsString,
    IsStrongPassword,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateUserDto {
    @IsString({ message: 'O nome do usuário deve ser um texto' })
    @IsNotEmpty({ message: 'O nome do usuário não pode ser vazio' })
    @MinLength(3, { message: 'O nome do usuário deve ter pelo menos 3 caracteres' })
    @MaxLength(50, { message: 'O nome do usuário não pode ter mais de 50 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    name!: string;

    @IsString({ message: 'O email do usuário deve ser um texto' })
    @IsNotEmpty({ message: 'O email do usuário não pode ser vazio' })
    @IsEmail({}, { message: 'O email do usuário deve ser um email válido' })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value,
    )
    email!: string;

    @IsString({ message: 'A senha do usuário deve ser um texto' })
    @IsNotEmpty({ message: 'A senha do usuário não pode ser vazia' })
    @MaxLength(50, { message: 'A senha do usuário não pode ter mais de 50 caracteres' })
    @MinLength(8, { message: 'A senha do usuário deve ter pelo menos 8 caracteres' })
    @IsStrongPassword(
        {},
        {
            message:
                'A senha deve ter letra maiúscula, minúscula, número e símbolo (mínimo 8 caracteres)',
        },
    )
    password!: string;
}