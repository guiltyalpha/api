import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class MentionTwitterLoyaltyTaskDto {
  @Expose()
  @IsString()
  userTwitterId!: string;
}
