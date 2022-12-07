import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class CompletedSuggestionLoyaltyTaskDto {
  @Expose()
  @IsString()
  email!: string;

  @Expose()
  @IsString()
  description!: string;
}
