import { Controller, Post, Body, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { GoogleAuthGuard } from './guards/google-auth/google-auth.guard';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('login')
  login(@Body() createAuthDto: CreateAuthDto) {
    return this.authService.login(createAuthDto);
  }


  // O guard redireciona para a tela de login do Google
  @UseGuards(GoogleAuthGuard)
  @Get("google/login")
  googleLogin() { }


  // O Google volta para cá; req.user é o usuário devolvido pela GoogleStrategy
  @UseGuards(GoogleAuthGuard)
  @Get("google/callback")
  googleCallback(@Req() req: any, @Res() res: any) {
    const token = this.authService.generateToken(req.user);
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
    
  }

}
