import { IsString, IsOptional, IsBoolean, IsNumber, IsUrl } from 'class-validator';

export class CreatePartnerProjectDto {
  @IsString()
  name!: string;

  @IsString()
  linkTitle!: string;

  @IsOptional()
  @IsUrl()
  logo?: string | null;

  @IsOptional()
  @IsBoolean()
  verificationIcon?: boolean | null;

  @IsOptional()
  @IsString()
  localizationId?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  projectDescription?: string;

  @IsOptional()
  @IsString()
  socialDescription?: string;

  @IsOptional()
  @IsNumber()
  investorId?: number;
}

export class UpdatePartnerProjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUrl()
  logo?: string | null;

  @IsOptional()
  @IsString()
  linkTitle?: string;

  @IsOptional()
  @IsBoolean()
  verificationIcon?: boolean | null;

  @IsOptional()
  @IsString()
  localizationId?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  projectDescription?: string;

  @IsOptional()
  @IsString()
  socialDescription?: string;

  @IsOptional()
  @IsString()
  investorId?: string;
}
