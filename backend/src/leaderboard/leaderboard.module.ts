import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardController } from './leaderboard.controller';
import { User } from '../entities/user.entity';
import { GameSession } from '../entities/game-session.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, GameSession])],
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
})
export class LeaderboardModule {}
