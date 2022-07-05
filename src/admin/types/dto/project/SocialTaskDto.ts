import { Expose } from 'class-transformer';
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { SocialMedia } from '../../../../shared/interfaces';

export class CreateSocialTaskDto {
  socialMedia!: SocialMedia;
  taskTitle!: string;
  taskDescription!: string;
  actionTitle!: string;
  actionLink!: string;
}

export class UpdateSocialTaskDto {
  socialMedia?: SocialMedia | null;
  taskTitle?: string | null;
  taskDescription?: string | null;
  actionTitle?: string | null;
  actionLink?: string | null;
}
