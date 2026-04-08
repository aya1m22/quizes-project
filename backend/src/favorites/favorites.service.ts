import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../entities/favorite.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoritesRepository: Repository<Favorite>,
  ) {}

  async toggle(userId: number, quizId: number) {
    const existing = await this.favoritesRepository.findOne({
      where: { userId, quizId },
    });

    if (existing) {
      await this.favoritesRepository.delete(existing.id);
      return { favorited: false };
    }

    const favorite = this.favoritesRepository.create({ userId, quizId });
    await this.favoritesRepository.save(favorite);
    return { favorited: true };
  }

  async getUserFavorites(userId: number) {
    const favorites = await this.favoritesRepository.find({
      where: { userId },
      relations: ['quiz', 'quiz.category', 'quiz.creator', 'quiz.questions'],
      order: { createdAt: 'DESC' },
    });

    return favorites.map((f) => ({
      ...f.quiz,
      creator: f.quiz?.creator
        ? { id: f.quiz.creator.id, username: f.quiz.creator.username, avatar: f.quiz.creator.avatar }
        : null,
      questionsCount: f.quiz?.questions?.length || 0,
      favoritedAt: f.createdAt,
    }));
  }

  async isFavorited(userId: number, quizId: number) {
    const favorite = await this.favoritesRepository.findOne({
      where: { userId, quizId },
    });
    return { favorited: !!favorite };
  }
}
