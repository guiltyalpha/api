import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class PhoneEntryDto {
  @Expose()
  @IsString()
  phone!: string;

  @Expose()
  @IsString()
  password!: string;
}
