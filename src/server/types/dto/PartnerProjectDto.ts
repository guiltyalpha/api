import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class CreatePartnerProjectDto {
  @Expose()
  @IsString()
  name!: string;

  @Expose()
  @IsString()
  linkTitle!: string;

  @Expose()
  @IsString()
  @IsOptional()
  logo?: string | null;

  @Expose()
  @IsString()
  @IsOptional()
  shortDescription?: string | null;

  @Expose()
  @IsString()
  @IsOptional()
  projectDescription?: string | null;

  @Expose()
  @IsString()
  @IsOptional()
  socialDescription?: string | null;
}

export class UpdatePartnerProjectDto {
  @Expose()
  @IsString()
  @IsOptional()
  name?: string;

  @Expose()
  @IsString()
  @IsOptional()
  logo?: string;

  @Expose()
  @IsString()
  @IsOptional()
  shortDescription?: string;

  @Expose()
  @IsString()
  @IsOptional()
  projectDescription?: string;

  @Expose()
  @IsString()
  @IsOptional()
  socialDescription?: string;
}
