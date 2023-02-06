import { MediaDto } from '../MediaDto';
import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  logo?: string | null;
  startAt!: Date;
  endAt!: Date;
  verificationIcon!: boolean;
  // backgroundImage!: string | null;
  shortDescription!: string;
  // previewImage!: string;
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
  verificationIcon?: boolean;
  // backgroundImage?: string | null;
  shortDescription?: string | null;
  // previewImage?: string | null;
  tokensAmount?: number;
  linkTitle?: string | null;
  media?: MediaDto | null;
}
