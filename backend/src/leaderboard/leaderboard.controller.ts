import { Controller, Get, UseGuards, Request, Query } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private leaderboardService: LeaderboardService) {}

  @Get()
  async getGlobalLeaderboard(@Query('limit') limit?: string) {
    return this.leaderboardService.getGlobalLeaderboard(limit ? +limit : 20);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyRank(@Request() req) {
    return this.leaderboardService.getUserRank(req.user.userId);
  }
}
