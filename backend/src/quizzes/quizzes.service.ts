import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { User } from '../entities/user.entity';
import { CreateQuizDto } from './dto/quiz.dto';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectRepository(Quiz)
    private quizzesRepository: Repository<Quiz>,
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,
    @InjectRepository(Answer)
    private answersRepository: Repository<Answer>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createQuizDto: CreateQuizDto, userId: number) {
    const quiz = this.quizzesRepository.create({
      title: createQuizDto.title,
      description: createQuizDto.description,
      difficulty: createQuizDto.difficulty || 'medium',
      timePerQuestion: createQuizDto.timePerQuestion || 30,
      categoryId: createQuizDto.categoryId,
      creatorId: userId,
    });

    const savedQuiz = await this.quizzesRepository.save(quiz);

    // Create questions and answers
    for (let i = 0; i < createQuizDto.questions.length; i++) {
      const qDto = createQuizDto.questions[i];
      const question = this.questionsRepository.create({
        text: qDto.text,
        type: qDto.type || 'multiple_choice',
        quizId: savedQuiz.id,
        order: qDto.order ?? i,
      });
      const savedQuestion = await this.questionsRepository.save(question);

      for (const aDto of qDto.answers) {
        const answer = this.answersRepository.create({
          text: aDto.text,
          isCorrect: aDto.isCorrect,
          questionId: savedQuestion.id,
        });
        await this.answersRepository.save(answer);
      }
    }

    // Update user's quizzesCreated count
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (user) {
      user.quizzesCreated += 1;
      await this.usersRepository.save(user);
    }

    return this.findById(savedQuiz.id);
  }

  async findAll(query?: { categoryId?: number; difficulty?: string; search?: string }) {
    const qb = this.quizzesRepository
      .createQueryBuilder('quiz')
      .leftJoinAndSelect('quiz.category', 'category')
      .leftJoinAndSelect('quiz.creator', 'creator')
      .leftJoinAndSelect('quiz.questions', 'questions')
      .leftJoinAndSelect('questions.answers', 'answers')
      .orderBy('quiz.createdAt', 'DESC');

    if (query?.categoryId) {
      qb.andWhere('quiz.categoryId = :categoryId', { categoryId: query.categoryId });
    }
    if (query?.difficulty) {
      qb.andWhere('quiz.difficulty = :difficulty', { difficulty: query.difficulty });
    }
    if (query?.search) {
      qb.andWhere('quiz.title LIKE :search', { search: `%${query.search}%` });
    }

    const quizzes = await qb.getMany();
    // Remove passwords from creator and correct answers from response
    return quizzes.map((quiz) => ({
      ...quiz,
      creator: quiz.creator ? { id: quiz.creator.id, username: quiz.creator.username, avatar: quiz.creator.avatar } : null,
      questionsCount: quiz.questions?.length || 0,
      questions: quiz.questions?.map((q) => ({
        ...q,
        answers: q.answers?.map((a) => ({ id: a.id, text: a.text })), // Hide isCorrect
      })),
    }));
  }

  async findById(id: number) {
    const quiz = await this.quizzesRepository.findOne({
      where: { id },
      relations: ['category', 'creator', 'questions', 'questions.answers'],
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    return {
      ...quiz,
      creator: quiz.creator ? { id: quiz.creator.id, username: quiz.creator.username, avatar: quiz.creator.avatar } : null,
      questionsCount: quiz.questions?.length || 0,
    };
  }

  async findByIdWithAnswers(id: number) {
    const quiz = await this.quizzesRepository.findOne({
      where: { id },
      relations: ['category', 'creator', 'questions', 'questions.answers'],
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    return quiz;
  }

  async findByCreator(userId: number) {
    const quizzes = await this.quizzesRepository.find({
      where: { creatorId: userId },
      relations: ['category', 'questions'],
      order: { createdAt: 'DESC' },
    });
    return quizzes.map((quiz) => ({
      ...quiz,
      questionsCount: quiz.questions?.length || 0,
    }));
  }

  async delete(id: number, userId: number) {
    const quiz = await this.quizzesRepository.findOne({ where: { id } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.creatorId !== userId) throw new ForbiddenException('Not authorized');

    // Delete associated questions and answers
    const questions = await this.questionsRepository.find({ where: { quizId: id } });
    for (const q of questions) {
      await this.answersRepository.delete({ questionId: q.id });
    }
    await this.questionsRepository.delete({ quizId: id });
    await this.quizzesRepository.delete(id);

    return { message: 'Quiz deleted successfully' };
  }

  async incrementTimesPlayed(quizId: number) {
    const quiz = await this.quizzesRepository.findOne({ where: { id: quizId } });
    if (quiz) {
      quiz.timesPlayed += 1;
      await this.quizzesRepository.save(quiz);
    }
  }

  async updateAverageRating(quizId: number, avgRating: number) {
    await this.quizzesRepository.update(quizId, { averageRating: avgRating });
  }
}
