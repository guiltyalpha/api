import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { IsNumber, IsString } from 'class-validator';
import { QuestTaskType } from '../types/interfaces/v2/quest.types';

export class FollowTaskTwitterDto extends BaseCreatingQuestTaskDto {
  @IsNumber()
  userId: number;

  @IsString()
  username: string;

  type!: QuestTaskType.FollowTwitter;
}

export class RetweetTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  tweetId: string;

  type!: QuestTaskType.ReTweetTwitter;
}

export class QuoteRetweetTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  tweetId: string;

  type!: QuestTaskType.QuoteReTweetTwitter;
}

export class AdditionalProgramDto {
  pointsPerLike?: number;
  pointsPerReTweet?: number;
  individualDuration?: number;
}

export class MentionTwitterTaskDto extends BaseCreatingQuestTaskDto {
  @IsNumber()
  userId: number;

  @IsString()
  username: string;

  type!: QuestTaskType.MentionTwitter;

  additionalProgramDto: AdditionalProgramDto;
}
