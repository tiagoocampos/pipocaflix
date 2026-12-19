import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateMessageDto {
  @IsString({ message: 'A mensagem deve ser um texto' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'A mensagem não pode ser vazia' })
  @MaxLength(1000, { message: 'A mensagem não pode ter mais de 1000 caracteres' })
  content!: string;
}