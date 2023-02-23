import { Expose } from 'class-transformer';
import { IsString, IsBoolean, IsOptional, IsArray, IsNumber } from 'class-validator';

export class ClaimDto {
  @Expose()
  @IsBoolean()
  @IsOptional()
  whitelisting?: boolean;

  @Expose()
  @IsArray()
  tokens!: RewardToken[];
}

class RewardToken {
  @Expose()
  @IsString()
  symbol!: string;

  @Expose()
  @IsNumber()
  amount!: number;

  @Expose()
  @IsString()
  logo!: string;
}
