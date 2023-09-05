import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { TokenType } from './index';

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
