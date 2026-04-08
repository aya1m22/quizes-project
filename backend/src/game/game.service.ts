import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameSession } from '../entities/game-session.entity';
import { QuizzesService } from '../quizzes/quizzes.service';
import { UsersService } from '../users/users.service';
import { SubmitGameDto } from './dto/game.dto';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(GameSession)
    private gameSessionRepository: Repository<GameSession>,
    private quizzesService: QuizzesService,
    private usersService: UsersService,
  ) {}

  async submitGame(submitGameDto: SubmitGameDto, userId: number) {
    const quiz = await this.quizzesService.findByIdWithAnswers(submitGameDto.quizId);
    if (!quiz) throw new NotFoundException('Quiz not found');

    let correctAnswers = 0;
    const totalQuestions = quiz.questions.length;
    const answerDetails: any[] = [];

    for (const submittedAnswer of submitGameDto.answers) {
      const question = quiz.questions.find((q) => q.id === submittedAnswer.questionId);
      if (!question) continue;

      const correctAnswer = question.answers.find((a) => a.isCorrect);
      const isCorrect = correctAnswer?.id === submittedAnswer.answerId;

      if (isCorrect) correctAnswers++;

      answerDetails.push({
        questionId: question.id,
        questionText: question.text,
        selectedAnswerId: submittedAnswer.answerId,
        correctAnswerId: correctAnswer?.id,
        isCorrect,
        answers: question.answers.map((a) => ({ id: a.id, text: a.text, isCorrect: a.isCorrect })),
      });
    }

    // Calculate XP: base 10 per correct answer + bonus for difficulty
    const difficultyMultiplier = quiz.difficulty === 'hard' ? 3 : quiz.difficulty === 'medium' ? 2 : 1;
    const xpEarned = correctAnswers * 10 * difficultyMultiplier;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    // Save session
    const session = this.gameSessionRepository.create({
      userId,
      quizId: quiz.id,
      score,
      totalQuestions,
      correctAnswers,
      xpEarned,
      timeTaken: submitGameDto.timeTaken,
    });
    await this.gameSessionRepository.save(session);

    // Update user stats
    await this.usersService.addXp(userId, xpEarned);
    await this.usersService.incrementStats(userId, correctAnswers, totalQuestions);

    // Update quiz times played
    await this.quizzesService.incrementTimesPlayed(quiz.id);

    return {
      sessionId: session.id,
      score,
      totalQuestions,
      correctAnswers,
      xpEarned,
      timeTaken: submitGameDto.timeTaken,
      answerDetails,
    };
  }

  async getUserHistory(userId: number) {
    return this.gameSessionRepository.find({
      where: { userId },
      relations: ['quiz', 'quiz.category'],
      order: { completedAt: 'DESC' },
      take: 20,
    });
  }

  async getRecentActivity(userId: number) {
    const sessions = await this.gameSessionRepository.find({
      where: { userId },
      relations: ['quiz'],
      order: { completedAt: 'DESC' },
      take: 5,
    });

    return sessions.map((s) => ({
      id: s.id,
      quizTitle: s.quiz?.title || 'Unknown Quiz',
      score: s.score,
      correctAnswers: s.correctAnswers,
      totalQuestions: s.totalQuestions,
      xpEarned: s.xpEarned,
      completedAt: s.completedAt,
    }));
  }
}
