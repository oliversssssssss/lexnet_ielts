import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      name: 'lexnet-ielts-api',
      phase: '1A',
      status: 'scaffold-ready',
      modules: ['auth', 'users', 'prisma', 'words', 'lexemes', 'relations', 'ai', 'queue']
    };
  }
}
