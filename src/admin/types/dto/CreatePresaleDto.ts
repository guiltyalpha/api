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
import { TierCondition } from '../../../db/entity/Presale';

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

export class CreatePresaleDto {
  @Expose()
  @IsBoolean()
  visible!: boolean;

  @Expose()
  @IsString()
  projectName!: string;

  @Expose()
  @IsString()
  tokenSymbol!: string;

  @Expose()
  @IsString()
  presaleType!: 'IDO' | 'INO';

  @Expose()
  @IsString()
  presaleAddress!: string;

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
  hardCap!: number;

  @Expose()
  @IsString()
  vesting!: string;

  @Expose()
  @IsString()
  presaleCurrency!: string;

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
  presaleStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  presaleEndAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TierConditionDto)
  tierCondition?: TierConditionDto[];
}
