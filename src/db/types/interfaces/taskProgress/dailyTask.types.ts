export interface DailyTaskProgressBody {
  id: number;
  answer: string;
  email: string;
  type: DailyTaskTypes;
  day: number;
  status: DailyStatus;
}

export enum DailyTaskTypes {
  tiktok = 'TikTok',
  instagram = 'Instagram',
}

export enum DailyStatus {
  OnReview = 'onReview',
  Confirmed = 'confirmed',
  Rejected = 'rejected',
  Expired = 'expired',
  Active = 'active',
}
