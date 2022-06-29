import { Expose } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSaleDto {
  @Expose()
  @IsString()
  tokenHolder!: string;

  @Expose()
  @IsInt()
  totalSupply!: number;

  @Expose()
  @IsString()
  headImage!: string;

  @Expose()
  @IsNumber()
  @IsOptional()
  hardCap!: number | null;

  @Expose()
  @IsArray()
  vesting!: number[];

  @Expose()
  @IsNumber()
  minAllocation!: number;

  @Expose()
  @IsNumber()
  maxAllocation!: number;

  @Expose()
  @IsNumber()
  pricePerToken!: number;

  @Expose()
  @IsNumber()
  projectId!: number;

  @Expose()
  @IsNumber()
  gasLimit!: number;

  @Expose()
  @IsNumber()
  gasPrice!: number;

  @Expose()
  @IsBoolean()
  hideAllocation!: boolean;

  @Expose()
  @IsNumber()
  generatedTokenDecimals!: number;

  @Expose()
  @IsNumber()
  generatedStableDecimals!: number;

  @Expose()
  @IsNumber()
  exchangeRate!: number;

  @Expose()
  @IsNumber()
  minTokenPart!: number;
}

export class UpdateSaleDto {
  @Expose()
  @IsString()
  @IsOptional()
  tokenHolder?: string;

  @Expose()
  @IsInt()
  @IsOptional()
  totalSupply?: number;

  @Expose()
  @IsString()
  @IsOptional()
  headImage?: string;

  @Expose()
  @IsNumber()
  @IsOptional()
  hardCap?: number | null;

  @Expose()
  @IsArray()
  @IsOptional()
  vesting?: number[];

  @Expose()
  @IsNumber()
  @IsOptional()
  minAllocation?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  maxAllocation?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  pricePerToken?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  projectId?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  gasLimit?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  gasPrice?: number;

  @Expose()
  @IsBoolean()
  @IsOptional()
  hideAllocation?: boolean;

  @Expose()
  @IsNumber()
  @IsOptional()
  generatedTokenDecimals?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  generatedStableDecimals?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  exchangeRate?: number;

  @Expose()
  @IsNumber()
  @IsOptional()
  minTokenPart?: number;
}
