import { MediaDto } from '../MediaDto';
import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  logo?: string | null;
  startAt!: Date;
  endAt!: Date;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  verificationIcon!: boolean;
  shortDescription!: string;
  linkTitle!: string;
  tokensAmount?: number;
  media?: MediaDto | null;
  loyaltyTasks?: CreateLoyaltyTaskDto[];
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  startAt?: Date | null;
  endAt?: Date | null;
  claimingStartAt?: Date;
  claimingEndAt?: Date;
  verificationIcon?: boolean;
  shortDescription?: string | null;
  tokensAmount?: number;
  linkTitle?: string | null;
  media?: MediaDto | null;
}
