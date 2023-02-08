import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  startAt!: Date;
  endAt!: Date;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription!: string;
  linkTitle!: string;
  tokensAmount?: number;
  loyaltyTasks?: CreateLoyaltyTaskDto[];
  partnerIds!: number[];
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  startAt?: Date | null;
  endAt?: Date | null;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  shortDescription?: string | null;
  tokensAmount?: number;
  linkTitle?: string | null;
  partnerIds?: number[];
}
