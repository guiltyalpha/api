import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { QuestTaskType } from "../types/interfaces/v2/quest.types";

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

  type!: QuestTaskType.SignUp;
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

  type!: QuestTaskType.WatchVideo;
}

export class CompleteOnboardingQuestTaskDto extends BaseCreatingQuestTaskDto {
  @IsBoolean()
  isOnboardingTask: boolean;

  @IsString()
  buttonText: string;

  @IsString()
  linkTitle: string;

  type!: QuestTaskType.CompletedOnboarding;
}
