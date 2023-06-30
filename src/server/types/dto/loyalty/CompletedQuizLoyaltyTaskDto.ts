import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class CompletedQuizLoyaltyTaskDto {
  @Expose()
  @IsString()
  answer!: string;
}
