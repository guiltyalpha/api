import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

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
  tokenId!: number | null;
}
