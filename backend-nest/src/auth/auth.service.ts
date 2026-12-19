import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAuthDto } from './dto/create-auth.dto.js';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) { }

  async login(createAuthDto: CreateAuthDto) {
    const { email, password } = createAuthDto;

    const user = await this.prisma.user.findUnique({ where: { email } });
    // quem só tem conta Google não tem senha: também é "credenciais inválidas"
    if (!user || !user.password) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return {
      token: this.generateToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },

      
    };


    
  }

  // Gera o JWT. Usado pelo login normal e pelo login com Google.
  generateToken(user: { id: string; email: string; name: string }) {
    const payload = { sub: user.id, email: user.email, name: user.name };
    return jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
    });
  }

  async validateGoogleUser(googleUser: { googleId: string; email: string; name: string; avatarUrl?: string }) {
    const userByGoogle = await this.prisma.user.findUnique({
      where: { googleId: googleUser.googleId },
    });
    if (userByGoogle) {
      // atualiza a foto, caso o usuário tenha trocado no Google
      return this.prisma.user.update({
        where: { id: userByGoogle.id },
        data: { avatarUrl: googleUser.avatarUrl },
      });
    }

    const userByEmail = await this.prisma.user.findUnique({
      where: { email: googleUser.email },
    });
    if (userByEmail) {
      return this.prisma.user.update({
        where: { id: userByEmail.id },
        data: { googleId: googleUser.googleId, avatarUrl: googleUser.avatarUrl },
      });
    }

    return this.prisma.user.create({
      data: {
        googleId: googleUser.googleId,
        email: googleUser.email,
        name: googleUser.name,
        avatarUrl: googleUser.avatarUrl,
      },
    });
  }
}