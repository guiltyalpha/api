import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { IsUrl } from 'class-validator';
import { LoyaltyTaskType } from '../types/interfaces/loyalty';

export class VisitLinkTaskDto extends BaseCreatingQuestTaskDto {
  @IsUrl()
  link: string;

  type: LoyaltyTaskType.VisitLink;
}

export class ReferralLinkTaskDto extends BaseCreatingQuestTaskDto {
  @IsUrl()
  redirectUrl: string;

  type: LoyaltyTaskType.ReferralLink;
}
