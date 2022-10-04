import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class ReferalLinkLoyaltyTaskDto {
  @Expose()
  @IsString()
  redirectLink!: string;
}
