import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { IsNumber, IsString } from 'class-validator';
import { LoyaltyTaskType } from '../types/interfaces/loyalty';

export class FollowTaskTwitterDto extends BaseCreatingQuestTaskDto {
  @IsNumber()
  userId: number;

  @IsString()
  username: string;

  type!: LoyaltyTaskType.FollowTwitter;
}

export class RetweetTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  tweetId: string;

  type!: LoyaltyTaskType.ReTweetTwitter;
}

export class QuoteRetweetTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  tweetId: string;

  type!: LoyaltyTaskType.QuoteReTweetTwitter;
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

  type!: LoyaltyTaskType.MentionTwitter;

  additionalProgramDto: AdditionalProgramDto;
}
