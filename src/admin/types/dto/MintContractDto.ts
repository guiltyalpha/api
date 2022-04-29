import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class MintContractDto {
  @Expose()
  @IsString()
  tokenAddress!: string;

  @Expose()
  @IsString()
  projectAddress!: string;
}
