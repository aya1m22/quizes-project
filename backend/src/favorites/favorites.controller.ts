import { Controller, Post, Get, Param, UseGuards, Request } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('favorites')
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Post(':quizId')
  @UseGuards(JwtAuthGuard)
  async toggleFavorite(@Param('quizId') quizId: string, @Request() req) {
    return this.favoritesService.toggle(req.user.userId, +quizId);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getMyFavorites(@Request() req) {
    return this.favoritesService.getUserFavorites(req.user.userId);
  }

  @Get(':quizId/check')
  @UseGuards(JwtAuthGuard)
  async checkFavorite(@Param('quizId') quizId: string, @Request() req) {
    return this.favoritesService.isFavorited(req.user.userId, +quizId);
  }
}
