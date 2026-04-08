import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findById(id: number): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const { password, ...result } = user;
    return result;
  }

  async findAll(): Promise<Partial<User>[]> {
    const users = await this.usersRepository.find({ order: { xp: 'DESC' } });
    return users.map(({ password, ...user }) => user);
  }

  async updateProfile(userId: number, updateData: { avatar?: string; username?: string }) {
    await this.usersRepository.update(userId, updateData);
    return this.findById(userId);
  }

  async addXp(userId: number, xpAmount: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    user.xp += xpAmount;
    // Level up every 500 XP
    user.level = Math.floor(user.xp / 500) + 1;
    await this.usersRepository.save(user);
    return user;
  }

  async incrementStats(userId: number, correct: number, total: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    user.quizzesCompleted += 1;
    user.correctAnswers += correct;
    user.totalAnswers += total;
    user.streak += 1;
    await this.usersRepository.save(user);
  }

  async getStats(userId: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return {
      xp: user.xp,
      level: user.level,
      quizzesCompleted: user.quizzesCompleted,
      quizzesCreated: user.quizzesCreated,
      streak: user.streak,
      correctAnswers: user.correctAnswers,
      totalAnswers: user.totalAnswers,
      accuracy: user.totalAnswers > 0 ? Math.round((user.correctAnswers / user.totalAnswers) * 100) : 0,
    };
  }
}
