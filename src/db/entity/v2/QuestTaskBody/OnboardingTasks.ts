import { IsBoolean, IsString, IsNotEmpty, IsOptional, IsUrl, IsNumber, ValidateNested } from 'class-validator';

export class SignUpTask {
  @IsBoolean()
  isOnboardingTask: boolean;

  @IsString()
  @IsNotEmpty()
  onboardingTitle: string;

  @IsString()
  @IsNotEmpty()
  onboardingDescription: string;
}

export class WatchVideoTask {
  @IsString()
  @IsNotEmpty()
  videoId: string;

  @IsBoolean()
  isOnboardingTask: boolean;

  @IsString()
  @IsNotEmpty()
  onboardingTitle: string;

  @IsString()
  @IsNotEmpty()
  onboardingDescription: string;
}

export class CompleteOnboardingTask {
  @IsBoolean()
  isOnboardingTask: boolean;

  @IsString()
  @IsNotEmpty()
  buttonText: string;

  @IsString()
  @IsNotEmpty()
  linkTitle: string;
}
