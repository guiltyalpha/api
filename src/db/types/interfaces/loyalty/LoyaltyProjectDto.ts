import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';
import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { QuestType } from '.';

export class CreateLoyaltyProjectDto {
  @IsString()
  projectName!: string;

  @IsString()
  projectDescription!: string;

  @IsString()
  socialDescription!: string;

  @IsString()
  startAt!: Date;

  @IsString()
  endAt!: Date;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsString()
  claimingStartAt?: Date;

  @IsOptional()
  @IsString()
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

  @IsOptional()
  @IsArray()
  partnerIds!: number[];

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
  backgroundImage?: string;

  @IsOptional()
  @IsString()
  previewImage: string;

  @IsOptional()
  @IsString()
  projectType?: QuestType;

  @IsOptional()
  @IsNumber()
  eligibleUsersCount?: number;

  @IsOptional()
  @IsString()
  partnerLinkTitle!: string;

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
  projectType?: QuestType;
  threshold?: number;
  eligibleUsersCount?: number;
  visible?: boolean;
  previewImage?: string;
  backgroundImage?: string;
  preview_img?: string;
}
