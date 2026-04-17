import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      name: 'lexnet-ielts-api',
      phase: '1D',
      status: 'local-run-ready',
      apiBasePath: '/api',
      healthPath: '/api/health',
      modules: ['auth', 'users', 'prisma', 'words', 'lexemes', 'relations', 'ai', 'queue'],
      smokeTest: {
        create: 'POST /api/words',
        list: 'GET /api/words',
        detail: 'GET /api/words/:wordId',
        updateProfile: 'PATCH /api/words/:wordId/profile',
        delete: 'DELETE /api/words/:wordId'
      }
    };
  }

  getHealth() {
    return {
      ok: true,
      name: 'lexnet-ielts-api',
      phase: '1D',
      timestamp: new Date().toISOString()
    };
  }
}
