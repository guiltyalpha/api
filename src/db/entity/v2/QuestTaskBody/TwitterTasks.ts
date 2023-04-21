import { IsString, IsNotEmpty, IsOptional, IsNumber, ValidateNested } from 'class-validator';

export class FollowTwitterTask {
  @IsNumber()
  userId: number;

  @IsString()
  @IsNotEmpty()
  username: string;
}

export class RetweetTwitterTask {
  @IsNumber()
  tweetId: number;
}

export class AdditionalProgram {
  @IsNumber()
  pointsPerLike: number;

  @IsNumber()
  pointsPerRetweet: number;

  @IsOptional()
  @IsNumber()
  individualDuration?: number;
}

export class QuoteRetweetTwitterTask {
  @IsString()
  tweetId: string;

  @ValidateNested()
  additionalProgram: AdditionalProgram;
}

export class MentionTwitterTask {
  @IsNumber()
  userId: number;

  @IsString()
  @IsNotEmpty()
  username: string;

  @ValidateNested()
  additionalProgram: AdditionalProgram;
}
