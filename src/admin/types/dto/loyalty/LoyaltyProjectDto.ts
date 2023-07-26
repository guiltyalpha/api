import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';
import { CreateOrReplaceRewardsDto } from './LoyaltyProjectRewardDto';
import { IsArray, IsBoolean, IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { QuestType } from '../../interfaces/loyalty';

export class CreateLoyaltyProjectDto {
  @IsString()
  projectName!: string;

  @IsString()
  projectDescription!: string;

  @IsString()
  socialDescription!: string;

  @IsDate()
  startAt!: Date;

  @IsDate()
  endAt!: Date;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsDate()
  claimingStartAt?: Date;

  @IsOptional()
  @IsDate()
  claimingEndAt?: Date;

  @IsString()
  shortDescription!: string;

  @IsString()
  linkTitle!: string;

  @IsOptional()
  @IsArray()
  languages?: string[];

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsNumber()
  tokensAmount?: number;

  @IsOptional()
  @IsArray()
  loyaltyTasks?: CreateLoyaltyTaskDto[];

  @IsArray()
  partnerIds!: number[];

  @IsOptional()
  @IsArray()
  scoreboardRewards?: CreateOrReplaceRewardsDto[];

  @IsOptional()
  @IsArray()
  luckyDrawRewards?: CreateOrReplaceRewardsDto[];

  @IsOptional()
  @IsArray()
  guaranteedRewards?: CreateOrReplaceRewardsDto[];

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsString()
  preview_img?: string;

  @IsOptional()
  @IsString()
  projectType?: QuestType;

  @IsOptional()
  @IsNumber()
  eligibleUsersCount?: number;

  @IsOptional()
  @IsNumber()
  luckyDrawThreshold?: number;

  @IsOptional()
  @IsNumber()
  guaranteedThreshold?: number;

  @IsOptional()
  @IsNumber()
  threshold?: number;
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  socialDescription?: string;
  startAt?: Date | null;
  endAt?: Date | null;
  sortOrder?: number;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription?: string | null;
  minTokenAmount?: number;
  linkTitle?: string | null;
  title?: string;
  partnerIds?: number[];
  scoreboardRewards?: CreateOrReplaceRewardsDto[];
  luckyDrawRewards?: CreateOrReplaceRewardsDto[];
  guaranteedRewards?: CreateOrReplaceRewardsDto[];

  projectType?: QuestType;

  luckyDrawThreshold?: number;
  guaranteedThreshold?: number;
  eligibleUsersCount?: number;
}
