import { IsNumber, IsString, Min, Max, IsOptional, MinLength } from 'class-validator';

export class CreateReviewDto {
  @IsNumber()
  quizId: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsOptional()
  @MinLength(1)
  comment?: string;
}
