import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class MediaDto {
  @Expose()
  @IsOptional()
  @IsString()
  telegram?: string;

  @Expose()
  @IsOptional()
  @IsString()
  discord?: string;

  @Expose()
  @IsOptional()
  @IsString()
  instagram?: string;

  @Expose()
  @IsOptional()
  @IsString()
  twitter?: string;

  @Expose()
  @IsOptional()
  @IsString()
  whitepaper?: string;

  @Expose()
  @IsOptional()
  @IsString()
  projectSite?: string;

  @Expose()
  @IsOptional()
  @IsString()
  facebook?: string;

  @Expose()
  @IsOptional()
  @IsString()
  reddit?: string;

  @Expose()
  @IsOptional()
  @IsString()
  youtube?: string;

  @Expose()
  @IsOptional()
  @IsString()
  medium?: string;

  @Expose()
  @IsOptional()
  @IsString()
  github?: string;

  @Expose()
  @IsOptional()
  @IsString()
  linkedin?: string;
}
