import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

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
  @IsString()
  photo_url?: string;

  @Expose()
  @IsString()
  username!: string;
}
