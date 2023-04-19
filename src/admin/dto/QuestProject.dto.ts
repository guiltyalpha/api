import {
  IsNotEmpty,
  IsString,
  IsDate,
  IsOptional,
  IsNumber,
  IsArray,
  ArrayMinSize,
  IsInt,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateOrReplaceRewardsDto } from '../types/dto/loyalty/LoyaltyProjectRewardDto';
import { CreateQuestTaskDto } from './questTaskBody.dto';

export class CreateQuestProjectDto {
  @IsNotEmpty()
  @IsString()
  projectName!: string;

  @IsNotEmpty()
  @IsString()
  projectDescription!: string;

  @IsNotEmpty()
  @IsString()
  socialDescription!: string;

  @IsNotEmpty()
  @IsDate()
  startAt!: Date;

  @IsNotEmpty()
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

  @IsNotEmpty()
  @IsString()
  shortDescription!: string;

  @IsNotEmpty()
  @IsString()
  linkTitle!: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  languages?: Array<string>;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsNumber()
  tokensAmount?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  tasks?: CreateQuestTaskDto[];

  @IsOptional()
  @IsBoolean()
  featured: boolean;

  @IsOptional()
  @IsString()
  preview_img: string | null;

  @IsOptional()
  @IsBoolean()
  visible: boolean;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  partnerIds!: number[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrReplaceRewardsDto)
  rewards?: CreateOrReplaceRewardsDto[];
}

export class UpdateQuestProjectDto {
  @IsOptional()
  @IsString()
  projectName?: string | null;

  @IsOptional()
  @IsString()
  projectDescription?: string | null;

  @IsOptional()
  @IsString()
  socialDescription?: string;

  @IsOptional()
  @IsDate()
  startAt?: Date | null;

  @IsOptional()
  @IsDate()
  endAt?: Date | null;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsDate()
  claimingStartAt?: Date;

  @IsOptional()
  @IsDate()
  claimingEndAt?: Date;

  @IsOptional()
  @IsString()
  shortDescription?: string | null;

  @IsOptional()
  @IsNumber()
  tokensAmount?: number;

  @IsOptional()
  @IsString()
  linkTitle?: string | null;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsBoolean()
  featured: boolean;

  @IsOptional()
  @IsString()
  preview_img: string | null;

  @IsOptional()
  @IsBoolean()
  visible: boolean;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  partnerIds?: number[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrReplaceRewardsDto)
  rewards?: CreateOrReplaceRewardsDto[];
}
