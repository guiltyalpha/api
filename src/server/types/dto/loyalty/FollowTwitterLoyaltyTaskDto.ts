import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class FollowTwitterLoyaltyTaskDto {
  @Expose()
  @IsString()
  userTwitterId!: string;
}
