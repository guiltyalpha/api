import { MediaDto } from '../MediaDto';
import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  startAt!: Date;
  endAt!: Date;
  backgroundImage!: string | null;
  avatar!: string | null;
  media!: MediaDto | MediaDto[];
  shortDescription!: string;
  previewImage!: string;
  linkTitle!: string;
  tokenId?: number;
  tokensAmount?: number;
  loyaltyTasks?: CreateLoyaltyTaskDto[];
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  startAt?: Date | null;
  endAt?: Date | null;

  backgroundImage?: string | null;
  avatar?: string | null;
  media?: MediaDto | MediaDto[] | null;
  shortDescription?: string | null;
  previewImage?: string | null;
  tokenId?: number;
  tokensAmount?: number;
  linkTitle?: string | null;
}
