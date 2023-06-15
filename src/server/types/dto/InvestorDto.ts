import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class UpdateInvestorDto {
  @Expose()
  @IsString()
  @IsOptional()
  wallet?: string | null;

  @Expose()
  @IsString()
  @IsOptional()
  username?: string;
}
export class DeleteInvestorDto {
  @Expose()
  @IsString()
  @IsOptional()
  deleteToken?: string;
}

export interface ResponseInvestorAnalyticsInfoDto {
  analytics_id: string;
  wallet: string | null;
  currentLevel: { tokensFrom: number; name: string; number: number; avatar: string };
  activeQuests: number;
  totalQuests: number;
  investorCreatingTime: number;
  investorId: number;
  isReferral: boolean;
  username: string | null;
  referrerCode: string | null;
}

export interface ResponseInvestorProfileDto {
  canBeReferral: boolean;
  connectedAccounts: {
    twitter: string | null;
    discord: string | null;
    telegram: string | null;
  };
  referralInfo: {
    referralProfit: number;
    claimableReferralProfit: number;
    referralCode: string;
  } | null;
  questInfo: {
    questProfit: number;
    completedQuests: CompletedQuest[];
    completedTasksNumber: number;
  };
  security: {
    twoFactorAuth: boolean;
    phoneNumber: string | null;
  };
  security: {
    twoFactorAuth: boolean;
    phoneNumber: string | null;
  };
}

export interface ResponseInvestorReferralDto {
  referralProfitByMonth: ReferralProfitByMonth;
  currentReferralRank: CurrentReferralRank;
  referralProfit: ReferralProfit;
  code: string;
}

export interface InvestorProfileReferralInfo {
  levels: Level[];
  referralProfit: number;
  claimableReferralProfit: number;
  questProfit: number;
  loyaltyProjects: CompletedQuest[];
  code: string;
}

interface ReferralProfitByMonth {
  averageByMonth: number; // средний профит в месяц за последние 12 месяцев
  referralProfitByMonth: ReferralInfoHistory[]; // профит за месяц в течение последних 12 месяцев
}

interface CurrentReferralRank {
  currentRank: ReferralRanksRule;
  nextRanks: ReferralRanksRule[];
  groupVolume: number;
  groupVolumeForNextRank: number;
}

interface ReferralProfit {
  referralProfit: number;
  referralsCount: number;
  referralsRanksCount: number;
  groupVolume: number;
  referralsByRanks: ReferralByRanksRule[];
}

interface CompletedQuest {
  profit: number;
  title: string;
}
