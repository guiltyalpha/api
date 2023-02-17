import { Expose } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import {
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectTrending,
} from '../../../../shared/types/interfaces/loyalty';

export class LoyaltyProjectFilterOptionsDto {
  @Expose()
  @IsOptional()
  @IsEnum(LoyaltyProjectTrending, { context: { values: Object.values(LoyaltyProjectTrending) } })
  trending?: LoyaltyProjectTrending;

  @Expose()
  @IsOptional()
  @IsEnum(LoyaltyProjectRewards, { context: { values: Object.values(LoyaltyProjectRewards) } })
  reward?: LoyaltyProjectRewards;

  @Expose()
  @IsOptional()
  @IsEnum(LoyaltyProjectStatuses, { context: { values: Object.values(LoyaltyProjectStatuses) } })
  status?: LoyaltyProjectStatuses;
}
