import { Controller, Get, Param, Post } from '@nestjs/common';
import { ReviewService } from './review.service';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get('tasks')
  getTasks() {
    return this.reviewService.getTasks();
  }

  @Post('tasks/:wordId/complete')
  completeTask(@Param('wordId') wordId: string) {
    return this.reviewService.completeTask(wordId);
  }
}
