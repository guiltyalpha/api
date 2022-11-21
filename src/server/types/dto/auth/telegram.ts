import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class TelegramOauthDto {
  @Expose()
  @IsString()
  id!: string;

  @Expose()
  @IsString()
  first_name!: string;

  @Expose()
  @IsOptional()
  @IsString()
  last_name?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  photo_url?: string;

  @Expose()
  @IsString()
  auth_date!: string;

  @Expose()
  @IsString()
  hash!: string;
}
