import { Expose } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSaleDto {
  tokenHolder!: string;
  totalSupply!: number;
  headImage!: string;
  hardCap?: number;
  vesting!: number[];
  minAllocation!: number;
  maxAllocation!: number;
  pricePerToken!: number;
  projectId!: number;
  gasLimit!: number;
  gasPrice!: number;
  hideAllocation!: boolean;
  generatedTokenDecimals!: number;
  generatedStableDecimals!: number;
  exchangeRate!: number;
  minTokenPart!: number;
}

export class UpdateSaleDto {
  tokenHolder?: string;
  totalSupply?: number;
  headImage?: string;
  hardCap?: number;
  vesting?: number[];
  minAllocation?: number;
  maxAllocation?: number;
  pricePerToken?: number;
  projectId?: number;
  gasLimit?: number;
  gasPrice?: number;
  hideAllocation?: boolean;
  generatedTokenDecimals?: number;
  generatedStableDecimals?: number;
  exchangeRate?: number;
  minTokenPart?: number;
}
