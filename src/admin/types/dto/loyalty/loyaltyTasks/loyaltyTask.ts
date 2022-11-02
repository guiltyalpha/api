import { LoyaltyTaskType } from '../../../../../shared/interfaces/loyalty';

export abstract class CreatingLoyaltyTaskDto {
  title!: string;
  points!: number;
  startAt?: Date | null;
  endAt?: Date | null;
}

export abstract class UpdatingLoyaltyTaskDto {
  title?: string | null;
  points?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
}

// VisitLink ---------- START
export class CreateVisitLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.VisitLink;
  link!: string;
  description?: string | null;
}

export class UpdateVisitLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.VisitLink;
  link?: string;
  description?: string | null;
}
// VisitLink ------------ END

// Fulfilled ---------- START
export class CreateFulfilledLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Fulfilled;
  description!: string;
  answers!: Array<string>;
}

export class UpdateFulfilledLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Fulfilled;
  description?: string | null;
  answers?: Array<string> | null;
}
// Fulfilled ------------ END

// ReferralLink ------- START
export class CreateReferralLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReferralLink;
  redirectLink!: string;
  description?: string | null;
}

export class UpdateReferralLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReferralLink;
  redirectLink?: string | null;
  description?: string | null;
}
// ReferralLink --------- END
