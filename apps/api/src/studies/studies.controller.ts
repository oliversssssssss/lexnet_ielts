import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { StudiesService, FeedbackInput, TestAnswerInput } from './studies.service';

@Controller('studies')
export class StudiesController {
  constructor(private readonly studiesService: StudiesService) {}

  @Get('books')
  listBooks() {
    return this.studiesService.listBooks();
  }

  @Get('session/:bookId')
  getSession(
    @Param('bookId') bookId: string,
    @Query('newWordsLimit') newWordsLimit?: string,
    @Query('reviewLimit') reviewLimit?: string
  ) {
    return this.studiesService.getSession(
      bookId,
      newWordsLimit ? Number(newWordsLimit) : undefined,
      reviewLimit ? Number(reviewLimit) : undefined
    );
  }

  @Post('feedback')
  submitFeedback(@Body() body: FeedbackInput) {
    return this.studiesService.submitFeedback(body);
  }

  @Post('submit-test')
  submitTestAnswer(@Body() body: TestAnswerInput) {
    return this.studiesService.submitTestAnswer(body);
  }

  @Post('submit-test-batch')
  submitTestBatch(@Body() body: { answers: TestAnswerInput[] }) {
    return this.studiesService.submitTestBatch(body.answers);
  }
}
