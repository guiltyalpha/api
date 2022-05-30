import { Expose } from 'class-transformer';
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { SocialMedia } from '../../../../shared/interfaces';

export class CreateSocialTaskDto {
  @Expose()
  @IsString()
  socialMedia!: SocialMedia;

  @Expose()
  @IsString()
  taskTitle!: string;

  @Expose()
  @IsString()
  taskDescription!: string;

  @Expose()
  @IsString()
  actionTitle!: string;

  @Expose()
  @IsString()
  actionLink!: string;
}

export class UpdateSocialTaskDto {
  @Expose()
  @IsEnum(SocialMedia)
  @IsOptional()
  socialMedia!: SocialMedia;

  @Expose()
  @IsString()
  @IsOptional()
  taskTitle!: string;

  @Expose()
  @IsString()
  @IsOptional()
  taskDescription!: string;

  @Expose()
  @IsString()
  @IsOptional()
  actionTitle!: string;

  @Expose()
  @IsString()
  @IsOptional()
  actionLink!: string;
}
