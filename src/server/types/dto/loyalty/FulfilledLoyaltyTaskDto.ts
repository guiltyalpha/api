import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class FulfilledLoyaltyTaskDto {
  @Expose()
  @IsString()
  answer!: string;
}
