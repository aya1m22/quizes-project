import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { GameModule } from './game/game.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { FavoritesModule } from './favorites/favorites.module';
import { ReviewsModule } from './reviews/reviews.module';
import { User } from './entities/user.entity';
import { Category } from './entities/category.entity';
import { Quiz } from './entities/quiz.entity';
import { Question } from './entities/question.entity';
import { Answer } from './entities/answer.entity';
import { GameSession } from './entities/game-session.entity';
import { Favorite } from './entities/favorite.entity';
import { Review } from './entities/review.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      autoSave: true,
      location: 'quizarena.db',
      entities: [User, Category, Quiz, Question, Answer, GameSession, Favorite, Review],
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    CategoriesModule,
    QuizzesModule,
    GameModule,
    LeaderboardModule,
    FavoritesModule,
    ReviewsModule,
  ],
})
export class AppModule {}
