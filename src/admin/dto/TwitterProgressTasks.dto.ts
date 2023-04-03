import { IsDate, IsNumber } from 'class-validator';
import { BaseQuestTaskProgressDto } from './questTaskProgress.dto';

export class QuoteRetweetTwitterProgressTaskDto extends BaseQuestTaskProgressDto {
  @IsNumber()
  tweetId: number;

  @IsNumber()
  likesCount: number;
  @IsNumber()
  retweetsCount: number;

  @IsDate()
  endAt: Date;
}

export class MentionTwitterProgressTaskDto extends BaseQuestTaskProgressDto {
  @IsNumber()
  tweetId: number;

  @IsNumber()
  likesCount: number;

  @IsNumber()
  retweetsCount: number;

  @IsDate()
  endAt: Date;
}
