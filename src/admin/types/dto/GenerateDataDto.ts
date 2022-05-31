import { Expose } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class GenerateDataDto {
  @Expose()
  @IsNumber()
  tokenDecimals!: number;

  @Expose()
  @IsNumber()
  minTokenPart!: number;

  @Expose()
  @IsNumber()
  stableDecimals!: number;

  @Expose()
  @IsNumber()
  tokenPrice!: number;
}
