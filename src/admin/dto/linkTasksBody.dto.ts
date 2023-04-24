import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { IsUrl } from 'class-validator';
import { QuestTaskType } from '../types/interfaces/loyalty';

export class VisitLinkTaskDto extends BaseCreatingQuestTaskDto {
  @IsUrl()
  link: string;

  type: QuestTaskType.VisitLink;
}

export class ReferralLinkTaskDto extends BaseCreatingQuestTaskDto {
  @IsUrl()
  redirectUrl: string;

  type: QuestTaskType.ReferralLink;
}
