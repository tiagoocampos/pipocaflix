import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { JwtStrategy } from './jwt.strategy';

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
    constructor(private jwtStrategy: JwtStrategy) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<Request>();
        const authHeader = request.headers.authorization;

        // sem token: é visitante, deixa passar sem usuário
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return true;
        }

        const token = authHeader.split(' ')[1];

        // com token: tenta validar, se der erro trata como visitante
        try {
            const user = await this.jwtStrategy.validate(token);
            (request as any).user = user;
        } catch {
            // token inválido ou expirado: ignora
        }

        return true;
    }
}