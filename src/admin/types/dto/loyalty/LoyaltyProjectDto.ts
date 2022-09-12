import { MediaDto } from '../MediaDto';
import { CreateLoyaltyTaskDto } from './LoyaltyTaskDto';

export class CreateLoyaltyProjectDto {
  projectName!: string;
  projectDescription!: string;
  projectStartAt!: Date;
  projectEndAt!: Date;
  backgroundImage!: string | null;
  avatar!: string | null;
  media!: MediaDto;
  shortDescription!: string;
  previewImage!: string;
  linkTitle!: string;
  loyaltyTasks?: CreateLoyaltyTaskDto[];
}

export class UpdateLoyaltyProjectDto {
  projectName?: string | null;
  projectDescription?: string | null;
  projectStartAt?: Date | null;
  projectEndAt?: Date | null;

  backgroundImage?: string | null;
  avatar?: string | null;
  media?: MediaDto | null;
  shortDescription?: string | null;
  previewImage?: string | null;

  linkTitle?: string | null;
}
