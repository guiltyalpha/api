import { CreateOrReplaceRewardsDto } from './LoyaltyProjectRewardDto';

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
