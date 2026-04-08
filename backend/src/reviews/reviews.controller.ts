import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createReviewDto: CreateReviewDto, @Request() req) {
    return this.reviewsService.create(createReviewDto, req.user.userId);
  }

  @Get('quiz/:quizId')
  async getQuizReviews(@Param('quizId') quizId: string) {
    return this.reviewsService.getQuizReviews(+quizId);
  }

  @Get('quiz/:quizId/rating')
  async getQuizRating(@Param('quizId') quizId: string) {
    return this.reviewsService.getQuizAverageRating(+quizId);
  }
}
