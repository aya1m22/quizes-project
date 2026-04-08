import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../entities/review.entity';
import { QuizzesService } from '../quizzes/quizzes.service';
import { CreateReviewDto } from './dto/review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    private quizzesService: QuizzesService,
  ) {}

  async create(createReviewDto: CreateReviewDto, userId: number) {
    // Check if user already reviewed this quiz
    const existing = await this.reviewsRepository.findOne({
      where: { userId, quizId: createReviewDto.quizId },
    });

    if (existing) {
      // Update existing review
      existing.rating = createReviewDto.rating;
      existing.comment = createReviewDto.comment || '';
      await this.reviewsRepository.save(existing);
    } else {
      // Create new review
      const review = this.reviewsRepository.create({
        userId,
        quizId: createReviewDto.quizId,
        rating: createReviewDto.rating,
        comment: createReviewDto.comment || '',
      });
      await this.reviewsRepository.save(review);
    }

    // Update quiz average rating
    const reviews = await this.reviewsRepository.find({
      where: { quizId: createReviewDto.quizId },
    });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await this.quizzesService.updateAverageRating(createReviewDto.quizId, avgRating);

    return { message: 'Review submitted successfully', averageRating: Math.round(avgRating * 10) / 10 };
  }

  async getQuizReviews(quizId: number) {
    return this.reviewsRepository.find({
      where: { quizId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async getQuizAverageRating(quizId: number) {
    const reviews = await this.reviewsRepository.find({
      where: { quizId },
    });
    if (reviews.length === 0) return { averageRating: 0, totalReviews: 0 };
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    return { averageRating: Math.round(avg * 10) / 10, totalReviews: reviews.length };
  }
}
