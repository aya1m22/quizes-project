import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { GameService } from './game.service';
import { SubmitGameDto } from './dto/game.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('game')
export class GameController {
  constructor(private gameService: GameService) {}

  @Post('submit')
  @UseGuards(JwtAuthGuard)
  async submitGame(@Body() submitGameDto: SubmitGameDto, @Request() req) {
    return this.gameService.submitGame(submitGameDto, req.user.userId);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  async getHistory(@Request() req) {
    return this.gameService.getUserHistory(req.user.userId);
  }

  @Get('recent')
  @UseGuards(JwtAuthGuard)
  async getRecentActivity(@Request() req) {
    return this.gameService.getRecentActivity(req.user.userId);
  }
}
