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
  @IsBoolean()
  handled!: boolean;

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
