import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { StudiesService, FeedbackInput } from './studies.service';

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
    @Body('newWordsLimit') newWordsLimit?: number,
    @Body('reviewLimit') reviewLimit?: number
  ) {
    return this.studiesService.getSession(bookId, newWordsLimit, reviewLimit);
  }

  @Post('feedback')
  submitFeedback(@Body() body: FeedbackInput) {
    return this.studiesService.submitFeedback(body);
  }
}
