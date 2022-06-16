import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsInstance, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Project } from '../../../../db/entity/Project';
import { MediaDto } from './MediaDto';
import { CreateSocialTaskDto } from './SocialTaskDto';

export class CreateProjectDto {
  @Expose()
  @IsString()
  projectName!: string;

  @Expose()
  @IsString()
  network!: Project['network'];

  @Expose()
  @IsString()
  tokenSymbol!: string;

  @Expose()
  @IsString()
  projectType!: 'IDO' | 'INO';

  @Expose()
  @IsString()
  projectAddress!: string;

  @Expose()
  @IsString()
  @IsOptional()
  tokenAddress!: string | null;

  @Expose()
  @IsString()
  backgroundImage!: string;

  @Expose()
  @IsString()
  avatar!: string;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeEndAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsInstance(MediaDto)
  @ValidateNested()
  @Type(() => MediaDto)
  media?: MediaDto;

  @Expose()
  @IsString()
  projectDescription!: string;

  @Expose()
  @IsString()
  @IsOptional()
  projectCurrency!: string | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectEndAt!: Date | null;

  @Expose()
  @IsString()
  shortDescription!: string;

  @Expose()
  @IsString()
  previewImage!: string;

  @Expose()
  @IsOptional()
  @IsString()
  participateButton!: string;

  @Expose()
  @IsBoolean()
  showStickyMenu!: boolean;

  @Expose()
  @IsString()
  projectCurrencyAddress!: string;

  @Expose()
  @IsString()
  projectCurrencyIcon!: string;

  @Expose()
  @IsString()
  linkTitle!: string;

  @Expose()
  @IsString()
  @IsOptional()
  whitelistProjectInfo!: string;

  @Expose()
  @IsString()
  @IsOptional()
  whitelistBasicInfo!: string;

  @Expose()
  @IsOptional()
  socialTasks!: CreateSocialTaskDto[];
}

export class UpdateProjectDto {
  @Expose()
  @IsString()
  @IsOptional()
  projectName!: string;

  @Expose()
  @IsString()
  @IsOptional()
  network!: Project['network'];

  @Expose()
  @IsString()
  @IsOptional()
  tokenSymbol!: string;

  @Expose()
  @IsString()
  @IsOptional()
  projectType!: 'IDO' | 'INO';

  @Expose()
  @IsString()
  @IsOptional()
  projectAddress!: string;

  @Expose()
  @IsString()
  @IsOptional()
  tokenAddress!: string | null;

  @Expose()
  @IsString()
  @IsOptional()
  backgroundImage!: string;

  @Expose()
  @IsString()
  @IsOptional()
  avatar!: string;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  subscribeEndAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsInstance(MediaDto)
  @ValidateNested()
  @Type(() => MediaDto)
  media?: MediaDto;

  @Expose()
  @IsString()
  @IsOptional()
  projectDescription!: string;

  @Expose()
  @IsString()
  @IsOptional()
  projectCurrency!: string | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectStartAt!: Date | null;

  @Expose()
  @IsOptional()
  @IsDateString()
  projectEndAt!: Date | null;

  @Expose()
  @IsString()
  @IsOptional()
  shortDescription!: string;

  @Expose()
  @IsString()
  @IsOptional()
  previewImage!: string;

  @Expose()
  @IsOptional()
  @IsString()
  participateButton!: string;

  @Expose()
  @IsBoolean()
  @IsOptional()
  showStickyMenu!: boolean;

  @Expose()
  @IsString()
  @IsOptional()
  projectCurrencyAddress!: string;

  @Expose()
  @IsString()
  @IsOptional()
  projectCurrencyIcon!: string;

  @Expose()
  @IsString()
  @IsOptional()
  linkTitle!: string;

  @Expose()
  @IsString()
  @IsOptional()
  whitelistProjectInfo!: string;

  @Expose()
  @IsString()
  @IsOptional()
  whitelistBasicInfo!: string;
}
