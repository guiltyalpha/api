import { IsArray, IsDate, IsEnum, IsInt, IsNumber, IsOptional, IsString, IsUrl } from 'class-validator';

import {
  CompleteOnboardingQuestTaskDto,
  CreateSignUpQuestTaskDto,
  CreateWatchVideoQuestTaskDto,
} from './onboardingTasksBody.dto';
import { ReferralLinkTaskDto, VisitLinkTaskDto } from './linkTasksBody.dto';
import {
  FollowTaskTwitterDto,
  MentionTwitterTaskDto,
  QuoteRetweetTaskDto,
  RetweetTaskDto,
} from './twitterTasksBody.dto';
import { JoinDiscordTaskDto, RoleDiscordTaskDto } from './discordTaskBody.dto';
import { LoyaltyTaskType } from '../types/interfaces/loyalty';

export abstract class BaseCreatingQuestTaskDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsInt()
  points: number;

  @IsNumber()
  questId: number;

  @IsOptional()
  @IsDate()
  startAt?: Date | null;

  @IsOptional()
  @IsDate()
  endAt?: Date | null;
}

export class JoinTelegramTaskDto extends BaseCreatingQuestTaskDto {
  @IsNumber()
  chainId: number;

  @IsUrl()
  inviteLink: string;

  type: LoyaltyTaskType.JoinTelegram;
}

// OpenQuizTask (ex-Fulfilled)
export class OpenQuizTaskDto extends BaseCreatingQuestTaskDto {
  @IsArray()
  answers: string;

  type: LoyaltyTaskType.OpenQuiz;
}

export class PartnerQuestTaskDto extends BaseCreatingQuestTaskDto {
  @IsNumber()
  projectId: number;
  @IsNumber()
  tasksCount: number;
  @IsUrl()
  projectLink: string;

  type: LoyaltyTaskType.PartnerQuest;
}

export type CreateQuestTaskDto =
  | CreateSignUpQuestTaskDto
  | CreateWatchVideoQuestTaskDto
  | CompleteOnboardingQuestTaskDto
  | VisitLinkTaskDto
  | ReferralLinkTaskDto
  | FollowTaskTwitterDto
  | RetweetTaskDto
  | QuoteRetweetTaskDto
  | MentionTwitterTaskDto
  | RoleDiscordTaskDto
  | JoinDiscordTaskDto
  | JoinTelegramTaskDto
  | OpenQuizTaskDto
  | PartnerQuestTaskDto;

export type UpdateQuestTaskDto = CreateQuestTaskDto;

// export class UpdatingLoyaltyTaskDto {
//   @IsNotEmpty()
//   id!: string;
//
//   @IsOptional()
//   @IsString()
//   name?: string;
//
//   @IsOptional()
//   @IsString()
//   icon?: string;
//
//   @IsOptional()
//   @IsBoolean()
//   isEnabled?: boolean;
// }
//
// // VisitLink ---------- START
// export class CreateVisitLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
//   @IsString()
//   type!: LoyaltyTaskType.VisitLink;
//
//   @IsUrl()
//   link!: string;
//
//   @IsString()
//   description!: string;
// }
//
// export class UpdateVisitLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
//   @IsOptional()
//   @IsString()
//   type?: LoyaltyTaskType.VisitLink;
//
//   @IsOptional()
//   @IsUrl()
//   link?: string;
//
//   @IsOptional()
//   @IsString()
//   description?: string;
// }
// // VisitLink ------------ END
//
// // Fulfilled ---------- START
// export class CreateOpenQuizLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
//   @IsString()
//   type!: LoyaltyTaskType.OpenQuiz;
//
//   @IsString()
//   description!: string;
//
//   @IsArray()
//   @IsString({ each: true })
//   answers!: Array<string>;
// }
//
// export class UpdateFulfilledLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
//   @IsOptional()
//   @IsString()
//   type?: LoyaltyTaskType.OpenQuiz;
//
//   @IsOptional()
//   @IsString()
//   description?: string;
//
//   @IsOptional()
//   @IsArray()
//   @IsString({ each: true })
//   answers?: Array<string> | null;
// }
// // Fulfilled ------------ END
//
// // ReferralLink ------- START
// export class CreateReferralLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
//   @IsString()
//   type!: LoyaltyTaskType.ReferralLink;
//
//   @IsUrl()
//   redirectLink!: string;
//
//   @IsString()
//   description!: string;
// }
//
// export class UpdateReferralLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
//   @IsOptional()
//   @IsString()
//   type?: LoyaltyTaskType.ReferralLink;
//
//   @IsOptional()
//   @IsUrl()
//   redirectLink?: string | null;
//
//   @IsOptional()
//   @IsString()
//   description?: string;
// }
//
// // SignUp ------- START
// export class CreateSignUpLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
//   @IsNotEmpty()
//   @IsString()
//   name!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   icon!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   onboardingTitle!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   onboardingDescription!: string;
//
//   @IsNotEmpty()
//   @IsBoolean()
//   isOnboardingTask!: boolean;
//
//   @IsNotEmpty()
//   @IsString()
//   description!: string;
// }
//
// export class UpdateSignUpLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
//   @IsOptional()
//   @IsString()
//   type?: LoyaltyTaskType.SignUp;
//
//   @IsOptional()
//   @IsString()
//   description?: string;
//
//   @IsOptional()
//   @IsString()
//   onboardingTitle?: string;
//
//   @IsOptional()
//   @IsString()
//   onboardingDescription?: string;
//
//   @IsOptional()
//   @IsBoolean()
//   isOnboardingTask?: boolean;
// }
// // SignUp --------- END
//
// // WatchVideo ------- START
// export class CreateWatchVideoLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
//   @IsNotEmpty()
//   @IsString()
//   name!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   icon!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   onboardingTitle!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   onboardingDescription!: string;
//
//   @IsNotEmpty()
//   @IsString()
//   videoId!: string;
//
//   @IsNotEmpty()
//   @IsBoolean()
//   isOnboardingTask!: boolean;
//
//   @IsNotEmpty()
//   @IsString()
//   description!: string;
// }
