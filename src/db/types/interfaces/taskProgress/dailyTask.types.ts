import { SuggestionStatus } from '../../../../shared/types/interfaces/loyalty';

export interface DailyTaskProgressBody {
  answer: string;
  email: string;
  type: DailyTaskTypes;
  day: number;
  status: SuggestionStatus;
}

export enum DailyTaskTypes {
  tiktok = 'TikTok',
  instagram = 'Instagram',
}
