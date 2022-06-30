import { Expose } from 'class-transformer';
import { IsNumber, IsOptional, IsString, IsBoolean } from 'class-validator';

export class CreateHeroSectionDto {
  @Expose()
  @IsString()
  image!: string;

  @Expose()
  @IsString()
  description!: string;

  @Expose()
  @IsNumber()
  priorityNumber!: number;

  @Expose()
  @IsNumber()
  projectId!: number;
}

export class UpdateHeroSectionDto {
  @Expose()
  @IsOptional()
  @IsString()
  image?: string;

  @Expose()
  @IsOptional()
  @IsString()
  description?: string;

  @Expose()
  @IsOptional()
  @IsNumber()
  priorityNumber?: number;

  @Expose()
  @IsOptional()
  @IsBoolean()
  status?: boolean;

  @Expose()
  @IsOptional()
  @IsNumber()
  projectId?: number;
}
