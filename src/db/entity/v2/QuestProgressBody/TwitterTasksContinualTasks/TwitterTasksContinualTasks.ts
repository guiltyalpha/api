import { IsString, IsNotEmpty, IsNumber, IsDate } from 'class-validator';

class TwitterTasksContinualTasks {
  @IsString()
  @IsNotEmpty()
  tweetId: string;

  @IsNumber()
  @IsNotEmpty()
  likesCount: number;

  @IsNumber()
  @IsNotEmpty()
  retweetCounts: number;

  @IsDate()
  @IsNotEmpty()
  endAt: Date;
}

export class MentionTwitterTask extends TwitterTasksContinualTasks {}

export class QuoteRetweetTask extends TwitterTasksContinualTasks {}
