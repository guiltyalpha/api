import { Expose } from 'class-transformer';
import { IsEmail, IsString } from 'class-validator';

export class EmailEntryDto {
  @Expose()
  @IsEmail()
  email!: string;

  @Expose()
  @IsString()
  password!: string;
}

export class EmailRegistrationDto {
  @Expose()
  @IsString()
  email!: string;

  @Expose()
  @IsString()
  password!: string;

  @Expose()
  @IsString()
  referralCode!: string;
}
