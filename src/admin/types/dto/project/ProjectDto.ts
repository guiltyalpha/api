import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsInstance, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Project } from '../../../../db/entity/Project';
import { MediaDto } from './MediaDto';
import { CreateSocialTaskDto } from './SocialTaskDto';

export enum ProjectType {
  IDO = 'IDO',
  INO = 'INO',
}

export class CreateProjectDto {
  projectName!: string;
  projectType!: ProjectType;
  projectAddress!: string;
  projectDescription!: string;
  projectCurrency?: string | null;
  projectStartAt?: Date | null;
  projectEndAt?: Date | null;
  projectCurrencyAddress!: string;
  projectCurrencyIcon!: string;

  network!: Project['network'];

  tokenSymbol!: string;
  tokenAddress?: string | null;

  backgroundImage!: string;
  avatar!: string;
  media!: MediaDto;
  shortDescription!: string;
  previewImage!: string;

  participateButton?: string | null;
  showStickyMenu!: boolean;

  linkTitle!: string;

  subscribeStartAt?: Date | null;
  subscribeEndAt?: Date | null;
  whitelistProjectInfo?: string | null;
  whitelistBasicInfo?: string | null;
  socialTasks?: CreateSocialTaskDto[] | null;
}

export class UpdateProjectDto {
  projectName?: string | null;
  projectType?: ProjectType | null;
  projectAddress?: string | null;
  projectDescription?: string | null;
  projectCurrency?: string | null;
  projectStartAt?: Date | null;
  projectEndAt?: Date | null;
  projectCurrencyAddress?: string | null;
  projectCurrencyIcon?: string | null;

  network?: Project['network'] | null;

  tokenSymbol?: string | null;
  tokenAddress?: string | null;

  backgroundImage?: string | null;
  avatar?: string | null;
  media?: MediaDto | null;
  shortDescription?: string | null;
  previewImage?: string | null;

  participateButton?: string | null;
  showStickyMenu?: boolean | null;

  linkTitle?: string | null;

  subscribeStartAt?: Date | null;
  subscribeEndAt?: Date | null;
  whitelistProjectInfo?: string | null;
  whitelistBasicInfo?: string | null;
  socialTasks?: CreateSocialTaskDto[] | null;
}
