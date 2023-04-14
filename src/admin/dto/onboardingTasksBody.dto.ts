import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { LoyaltyTaskType } from '../types/interfaces/loyalty';

export class CreateSignUpQuestTaskDto extends BaseCreatingQuestTaskDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsString()
  icon!: string;

  @IsNotEmpty()
  @IsString()
  onboardingTitle!: string;

  @IsNotEmpty()
  @IsString()
  onboardingDescription!: string;

  @IsNotEmpty()
  @IsBoolean()
  isOnboardingTask!: boolean;

  @IsNotEmpty()
  @IsString()
  description!: string;

  type!: LoyaltyTaskType.SignUp;
}

export class CreateWatchVideoQuestTaskDto extends BaseCreatingQuestTaskDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsString()
  icon!: string;

  @IsNotEmpty()
  @IsString()
  onboardingTitle!: string;

  @IsNotEmpty()
  @IsString()
  onboardingDescription!: string;

  @IsNotEmpty()
  @IsString()
  videoId!: string;

  @IsNotEmpty()
  @IsBoolean()
  isOnboardingTask!: boolean;

  @IsNotEmpty()
  @IsString()
  description!: string;

  type!: LoyaltyTaskType.WatchVideo;
}

export class CompleteOnboardingQuestTaskDto extends BaseCreatingQuestTaskDto {
  @IsBoolean()
  isOnboardingTask: boolean;

  @IsString()
  buttonText: string;

  @IsString()
  linkTitle: string;

  type!: LoyaltyTaskType.CompletedOnboarding;
}
