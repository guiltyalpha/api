import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateLoyaltyRewardDto {
  @IsNumber()
  id!: number;

  @IsNumber()
  amount!: number;

  @IsBoolean()
  isClaimable!: boolean;

  @IsString()
  description!: string;

  @IsNumber()
  @IsOptional()
  startPlace?: number | null;

  @IsNumber()
  @IsOptional()
  endPlace?: number | null;

  @IsNumber()
  @IsOptional()
  loyaltyProjectId!: number | null;

  @IsNumber()
  @IsOptional()
  tokenId!: number | null;
}
