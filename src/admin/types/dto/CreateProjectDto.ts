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

  @Expose()
  @IsOptional()
  @IsString()
  facebook?: string;

  @Expose()
  @IsOptional()
  @IsString()
  reddit?: string;

  @Expose()
  @IsOptional()
  @IsString()
  youtube?: string;

  @Expose()
  @IsOptional()
  @IsString()
  medium?: string;

  @Expose()
  @IsOptional()
  @IsString()
  github?: string;

  @Expose()
  @IsOptional()
  @IsString()
  linkedin?: string;
}

class TierConditionDto {
  @Expose()
  @IsInt()
  tier!: number;

  @Expose()
  @IsNumber()
  price!: number;
}
export class CreateProjectDto {
  @Expose()
  @IsString()
  projectName!: string;

  @Expose()
  @IsString()
  network!: Project['network'];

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
  @IsOptional()
  tokenAddress!: string | null;

  @Expose()
  @IsString()
  backgroundImage!: string;

  @Expose()
  @IsString()
  avatar!: string;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeEndAt!: Date | null;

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
  @IsString()
  @IsOptional()
  projectCurrency!: string | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectEndAt!: Date | null;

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
  @IsString()
  linkTitle!: string;
}
