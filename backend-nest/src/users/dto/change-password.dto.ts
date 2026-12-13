import { Transform } from 'class-transformer';
import {
    IsNotEmpty,
    IsString,
    IsStrongPassword,
    MaxLength,
    MinLength,
} from 'class-validator';

export class ChangePasswordDto {
    @IsString({ message: 'A senha atual deve ser um texto' })
    @IsNotEmpty({ message: 'A senha atual não pode ser vazia' })
    currentPassword!: string;

    @IsString({ message: 'A nova senha deve ser um texto' })
    @IsNotEmpty({ message: 'A nova senha não pode ser vazia' })
    @MinLength(8, { message: 'A nova senha deve ter pelo menos 8 caracteres' })
    @MaxLength(50, { message: 'A nova senha não pode ter mais de 50 caracteres' })
    @IsStrongPassword(
        {},
        {
            message:
                'A senha deve ter letra maiúscula, minúscula, número e símbolo (mínimo 8 caracteres)',
        },
    )
    newPassword!: string;
}