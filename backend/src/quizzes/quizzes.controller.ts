import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { QuizzesService } from './quizzes.service';
import { CreateQuizDto } from './dto/quiz.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('quizzes')
export class QuizzesController {
  constructor(private quizzesService: QuizzesService) {}

  @Get()
  async findAll(
    @Query('categoryId') categoryId?: string,
    @Query('difficulty') difficulty?: string,
    @Query('search') search?: string,
  ) {
    return this.quizzesService.findAll({
      categoryId: categoryId ? +categoryId : undefined,
      difficulty,
      search,
    });
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async findMyQuizzes(@Request() req) {
    return this.quizzesService.findByCreator(req.user.userId);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.quizzesService.findById(+id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createQuizDto: CreateQuizDto, @Request() req) {
    return this.quizzesService.create(createQuizDto, req.user.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @Request() req) {
    return this.quizzesService.delete(+id, req.user.userId);
  }
}
