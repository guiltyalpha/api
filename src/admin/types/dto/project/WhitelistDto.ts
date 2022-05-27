import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { CreateSocialTaskDto } from './SocialTaskDto';

export class CreateWhitelistDto {
  @Expose()
  @IsString()
  basicInfo!: string;

  @Expose()
  socialTasks!: CreateSocialTaskDto[];
}

export class UpdateWhitelistDto {
  @Expose()
  @IsString()
  @IsOptional()
  basicInfo!: string;

  @Expose()
  socialTasks!: CreateSocialTaskDto[];
}
