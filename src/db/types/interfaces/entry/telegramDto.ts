import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class TelegramEntryDto {
  @Expose()
  @IsString()
  auth_date!: string;

  @Expose()
  @IsString()
  first_name!: string;

  @Expose()
  @IsString()
  hash!: string;

  @Expose()
  @IsString()
  id!: string;

  @Expose()
  @IsOptional()
  @IsString()
  photo_url?: string;

  @Expose()
  @IsString()
  username!: string;
}
