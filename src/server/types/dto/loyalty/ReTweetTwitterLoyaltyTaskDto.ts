import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class ReTweetTwitterLoyaltyTaskDto {
  @Expose()
  @IsString()
  userTwitterId!: string;
}
