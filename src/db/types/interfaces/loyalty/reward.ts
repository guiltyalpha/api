import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { TokenType } from './index';
import { Type } from 'class-transformer';

export class CreateLoyaltyRewardDto {
  @IsNumber()
  id?: number;

  @IsNumber()
  amount!: number;

  @IsBoolean()
  isClaimable!: boolean;

  @IsString()
  description!: string;

  @IsNumber()
  @IsOptional()
  startPlace?: number;

  @IsNumber()
  @IsOptional()
  endPlace?: number;

  @IsNumber()
  @IsOptional()
  loyaltyProjectId?: number | null;

  @IsNumber()
  @IsOptional()
  contractId!: number | null;

  @IsString()
  @IsEnum(TokenType)
  type: TokenType;

  @IsString()
  @IsOptional()
  whiteListingName?: string;
}

export class CreateNftRewardDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  name!: string;

  @IsOptional()
  @IsNumber()
  contractId!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => Reward)
  rewards!: Reward[];

  @IsOptional()
  @IsString()
  image!: string;

  @IsOptional()
  @IsNumber()
  loyaltyProjectId!: number;
}

class Reward {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsNumber()
  amount!: number;

  @IsNumber()
  @Min(1)
  startPlace!: number;

  @IsNumber()
  @Min(1)
  @ValidateIf((detail) => detail.endPlace! >= detail.startPlace)
  endPlace!: number;
}
