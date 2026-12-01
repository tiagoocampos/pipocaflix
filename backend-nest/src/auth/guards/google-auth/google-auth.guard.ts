import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  // pede ao Google para sempre mostrar a tela de escolher a conta
  getAuthenticateOptions() {
    return { prompt: 'select_account' };
  }
}
