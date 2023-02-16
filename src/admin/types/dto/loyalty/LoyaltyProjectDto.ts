import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';
import { CreateOrReplaceRewardsDto } from './LoyaltyProjectRewardDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  socialDescription!: string;
  startAt!: Date;
  endAt!: Date;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription!: string;
  linkTitle!: string;
  alTokensAmountReward?: number;
  languages!: Array<string>;
  loyaltyTasks?: CreateLoyaltyTaskDto[];
  partnerIds!: number[];
  rewards?: CreateOrReplaceRewardsDto[];
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  socialDescription!: string;
  startAt?: Date | null;
  endAt?: Date | null;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription?: string | null;
  alTokensAmountReward?: number;
  linkTitle?: string | null;
  partnerIds?: number[];
  rewards?: CreateOrReplaceRewardsDto[];
}
