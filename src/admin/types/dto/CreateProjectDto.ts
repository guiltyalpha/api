import { Expose, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInstance,
  IsInt,
  IsNotEmptyObject,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { Project, ProjectDescriptionType } from '../../../db/entity/Project';

class MediaDto {
  @Expose()
  @IsOptional()
  @IsString()
  telegram?: string;

  @Expose()
  @IsOptional()
  @IsString()
  discord?: string;

  @Expose()
  @IsOptional()
  @IsString()
  instagram?: string;

  @Expose()
  @IsOptional()
  @IsString()
  twitter?: string;

  @Expose()
  @IsOptional()
  @IsString()
  whitepaper?: string;

  @Expose()
  @IsOptional()
  @IsString()
  projectSite?: string;
}

class TierConditionDto {
  @Expose()
  @IsInt()
  tier!: number;

  @Expose()
  @IsNumber()
  price!: number;
}

class ProjectDescriptionDto {
  @Expose()
  @IsEnum(ProjectDescriptionType)
  type!: ProjectDescriptionType;

  @Expose()
  @IsString()
  content!: string;
}

export class CreateProjectDto extends Project {
  @Expose()
  @IsString()
  projectName!: string;

  @Expose()
  @IsString()
  tokenSymbol!: string;

  @Expose()
  @IsString()
  projectType!: 'IDO' | 'INO';

  @Expose()
  @IsString()
  projectAddress!: string;

  @Expose()
  @IsString()
  tokenAddress!: string | null;

  @Expose()
  @IsInt()
  totalSupply!: number;

  @Expose()
  @IsString()
  backgroundImage!: string;

  @Expose()
  @IsString()
  avatar!: string;

  @Expose()
  @IsString()
  status!: string;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeEndAt!: Date | null;

  @Expose()
  @IsString()
  creatorName!: string;

  @Expose()
  @IsOptional()
  @IsInstance(MediaDto)
  @ValidateNested()
  @Type(() => MediaDto)
  media?: MediaDto;

  // @Expose()
  // @IsArray()
  // @Type(() => ProjectDescriptionDto)
  // @IsNotEmptyObject({ nullable: false }, { each: true })
  // @ValidateNested({ each: true })
  // projectDescription!: ProjectDescriptionDto[];

  @Expose()
  @IsString()
  projectDescription!: string;

  @Expose()
  @IsNumber()
  hardCap!: number;

  @Expose()
  @IsString()
  vesting!: string;

  @Expose()
  @IsString()
  projectCurrency!: string;

  @Expose()
  @IsString()
  accessType!: string;

  @Expose()
  @IsNumber()
  minAllocation!: number;

  @Expose()
  @IsNumber()
  maxAllocation!: number;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectEndAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TierConditionDto)
  tierCondition?: TierConditionDto[];

  @Expose()
  @IsString()
  shortDescription!: string;

  @Expose()
  @IsString()
  previewImage!: string;

  @Expose()
  @IsOptional()
  @IsString()
  participateButton!: string;
}
