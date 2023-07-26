import { IsArray, IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { CreateOrReplaceRewardsDto } from './LoyaltyProjectRewardDto';
import { QuestType } from '../../interfaces/loyalty';

export class CreateLoyaltyProjectDto {
  @IsString()
  projectName!: string;

  @IsString()
  title!: string;

  @IsString()
  projectDescription!: string;

  @IsString()
  socialDescription!: string;

  @IsDateString()
  startAt!: Date;

  @IsDateString()
  endAt!: Date;

  @IsString()
  shortDescription!: string;

  @IsString()
  linkTitle!: string;

  @IsString()
  partnerLinkTitle!: string;

  @IsOptional()
  @IsString()
  previewImage?: string;

  @IsOptional()
  @IsEnum(QuestType)
  projectType?: QuestType;

  @IsOptional()
  @IsNumber()
  eligibleUsersCount?: number;

  @IsOptional()
  @IsNumber()
  threshold?: number;
}

export class UpdateLoyaltyProjectDto {
  @IsOptional()
  @IsString()
  projectName?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  previewImage?: string;

  @IsOptional()
  @IsString()
  projectDescription?: string;

  @IsOptional()
  @IsString()
  socialDescription?: string;

  @IsOptional()
  @IsDateString()
  startAt?: Date;

  @IsOptional()
  @IsDateString()
  endAt?: Date;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsArray()
  rewards?: CreateOrReplaceRewardsDto[];

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsNumber()
  tokensAmount?: number;

  @IsOptional()
  @IsNumber()
  eligibleUsersCount?: number;

  @IsOptional()
  @IsEnum(QuestType)
  projectType?: QuestType;
}
