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

  @IsString()
  @IsOptional()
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
  @IsOptional()
  @IsString()
  projectName?: string | null;

  @IsOptional()
  @IsString()
  projectDescription?: string | null;

  @IsString()
  @IsOptional()
  socialDescription?: string;

  @IsOptional()
  @IsString()
  startAt?: Date | null;

  @IsOptional()
  @IsString()
  endAt?: Date | null;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsString()
  @IsOptional()
  claimingStartAt?: Date;

  @IsString()
  @IsOptional()
  claimingEndAt?: Date;

  @IsOptional()
  @IsString()
  shortDescription?: string | null;

  @IsOptional()
  @IsNumber()
  minTokenAmount?: number;

  @IsOptional()
  @IsString()
  linkTitle?: string | null;

  @IsString()
  title?: string;

  @IsOptional()
  @IsArray()
  partnerIds?: number[];

  // Assuming QuestType is an enum or a custom type for the projectType property
  @IsOptional()
  projectType?: QuestType;

  @IsOptional()
  @IsNumber()
  threshold?: number;

  @IsOptional()
  @IsNumber()
  eligibleUsersCount?: number;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsString()
  previewImage?: string;

  @IsOptional()
  @IsString()
  backgroundImage?: string;

  @IsOptional()
  @IsString()
  preview_img?: string;
}
