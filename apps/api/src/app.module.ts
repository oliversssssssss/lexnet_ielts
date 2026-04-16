import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LexemesModule } from './lexemes/lexemes.module';
import { PrismaModule } from './prisma/prisma.module';
import { QueueModule } from './queue/queue.module';
import { RelationsModule } from './relations/relations.module';
import { UsersModule } from './users/users.module';
import { WordsModule } from './words/words.module';

@Module({
  imports: [AuthModule, UsersModule, PrismaModule, WordsModule, LexemesModule, RelationsModule, AiModule, QueueModule],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}
