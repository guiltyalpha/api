import { Expose, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInstance,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { Project } from '../../../db/entity/Project';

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
  tokenHolder!: string;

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

  @Expose()
  @IsString()
  projectDescription!: string;

  @Expose()
  @IsNumber()
  @IsOptional()
  hardCap!: number | null;

  @Expose()
  @IsArray()
  vesting!: number[];

  @Expose()
  @IsString()
  @IsOptional()
  projectCurrency!: string | null;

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

  @Expose()
  @IsBoolean()
  showStickyMenu!: boolean;

  @Expose()
  @IsString()
  projectCurrencyAddress!: string;

  @Expose()
  @IsString()
  projectCurrencyIcon!: string;

  @Expose()
  @IsNumber()
  pricePerToken!: number;
}
