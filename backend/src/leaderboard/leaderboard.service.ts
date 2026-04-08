import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { GameSession } from '../entities/game-session.entity';

@Injectable()
export class LeaderboardService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(GameSession)
    private gameSessionRepository: Repository<GameSession>,
  ) {}

  async getGlobalLeaderboard(limit: number = 20) {
    const users = await this.usersRepository.find({
      order: { xp: 'DESC' },
      take: limit,
    });

    return users.map((user, index) => ({
      rank: index + 1,
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      xp: user.xp,
      level: user.level,
      quizzesCompleted: user.quizzesCompleted,
      streak: user.streak,
      accuracy: user.totalAnswers > 0 ? Math.round((user.correctAnswers / user.totalAnswers) * 100) : 0,
    }));
  }

  async getUserRank(userId: number) {
    const users = await this.usersRepository.find({ order: { xp: 'DESC' } });
    const rank = users.findIndex((u) => u.id === userId) + 1;
    return { rank, totalUsers: users.length };
  }
}
