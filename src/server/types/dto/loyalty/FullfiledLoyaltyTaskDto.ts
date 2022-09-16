import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class FullfiledLoyaltyTaskDto {
  @Expose()
  @IsString()
  answer!: string;
}
