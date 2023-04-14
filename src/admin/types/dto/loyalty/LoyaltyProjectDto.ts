import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';
import { CreateOrReplaceRewardsDto } from './LoyaltyProjectRewardDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  socialDescription!: string;
  startAt!: Date;
  endAt!: Date;
  sortOrder?: number;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription!: string;
  linkTitle!: string;
  languages?: Array<string>;
  title?: string;
  tokensAmount?: number;
  loyaltyTasks?: CreateLoyaltyTaskDto[];
  partnerIds!: number[];
  rewards?: CreateOrReplaceRewardsDto[];
  visible?: boolean;
  featured?: boolean;
  preview_img?: string;
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  socialDescription?: string;
  startAt?: Date | null;
  endAt?: Date | null;
  sortOrder?: number;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription?: string | null;
  tokensAmount?: number;
  linkTitle?: string | null;
  title?: string;
  partnerIds?: number[];
  rewards?: CreateOrReplaceRewardsDto[];
}
