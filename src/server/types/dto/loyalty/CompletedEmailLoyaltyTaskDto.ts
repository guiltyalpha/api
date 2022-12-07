import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class CompletedEmailLoyaltyTaskDto {
  @Expose()
  @IsString()
  email!: string;
}
