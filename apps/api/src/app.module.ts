import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LexemesModule } from './lexemes/lexemes.module';
import { PrismaModule } from './prisma/prisma.module';
import { QueueModule } from './queue/queue.module';
import { ReadingsModule } from './readings/readings.module';
import { ReviewModule } from './review/review.module';
import { RelationsModule } from './relations/relations.module';
import { SpeakingsModule } from './speakings/speakings.module';
import { StudiesModule } from './studies/studies.module';
import { UsersModule } from './users/users.module';
import { WordsModule } from './words/words.module';
import { WritingsModule } from './writings/writings.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    PrismaModule,
    WordsModule,
    LexemesModule,
    RelationsModule,
    AiModule,
    QueueModule,
    ReadingsModule,
    WritingsModule,
    SpeakingsModule,
    StudiesModule,
    ReviewModule
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}
