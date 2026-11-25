// O @nestjs/passport é só ESM e o Jest não consegue carregá-lo.
// Nos testes, trocamos o AuthGuard por uma classe vazia.
jest.mock('@nestjs/passport', () => ({ AuthGuard: () => class {} }));

import { GoogleAuthGuard } from './google-auth.guard';

describe('GoogleAuthGuard', () => {
  it('should be defined', () => {
    expect(new GoogleAuthGuard()).toBeDefined();
  });
});
