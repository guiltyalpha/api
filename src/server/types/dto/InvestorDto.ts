import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class UpdateInvestorDto {
  @Expose()
  @IsString()
  @IsOptional()
  wallet?: string;

  @Expose()
  @IsString()
  @IsOptional()
  referralCode?: string;

  @Expose()
  @IsString()
  @IsOptional()
  username?: string;
}

export interface ResponseInvestorDto {
  wallet: string | null;
  username: string;
  referralCode: string | null;
  connectedAccounts: {
    twitter: string | null;
    discord: string | null;
    telegram: string | null;
  };
}
