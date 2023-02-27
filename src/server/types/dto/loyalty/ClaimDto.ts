import { Expose } from 'class-transformer';
import { IsString, IsBoolean, IsOptional, ValidateNested, IsNumber, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class ClaimDto {
  @Expose()
  @IsBoolean()
  @IsOptional()
  whitelisting?: boolean;

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RewardToken)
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
  @IsOptional()
  logo?: string;
}
