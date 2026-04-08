import { IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SubmitAnswerDto {
  @IsNumber()
  questionId: number;

  @IsNumber()
  answerId: number;
}

export class SubmitGameDto {
  @IsNumber()
  quizId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubmitAnswerDto)
  answers: SubmitAnswerDto[];

  @IsNumber()
  timeTaken: number; // total seconds
}
