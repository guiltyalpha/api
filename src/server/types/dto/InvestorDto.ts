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

export interface ResponseInvestorDto {
  isAbilityToBeReferrer: boolean;
  analytics_id: string;
  wallet: string | null;
  username: string;
  investorCreatingTime: number;
  activeQuests: number;
  isReferral: boolean;
  referralCode: string | null;
  investorId: number;
  totalQuests: number;
  security: {
    twoFactorAuth: boolean;
    phoneNumber: string | null;
  };
  connectedAccounts: ConnectedAccounts;
  referralInfo: {
    code: string;
    alphaGuiltyIncome: AlphaGuiltyIncome;
    alphaLoyaltyIncome: AlphaLoyaltyIncome;
    referralIncomeByMonth: ReferralProfitByMonth;
    availableReferralIncome: AvailableReferralIncome;
    currentReferralRank: CurrentReferralRank;
    monthlyReferralVolume: ReferralProfit;
  };
}

export interface ResponseInvestorMetaInfoDto {
  analytics_id: string;
  wallet: string | null;
  currentLevel: string;
  activeQuests: number;
  totalQuests: number;
  investorCreatingTime: number;
  investorId: number;
  isReferral: boolean;
  username: string;
  referralCode: string | null;
}

export interface ResponseInvestorProfileDto {
  connectedAccounts: ConnectedAccounts;
  isAbilityToBeReferrer: boolean;
  referralInfo: {
    levels: Level[];
    referralProfit: number;
    claimableReferralProfit: number;
    questProfit: number;
    loyaltyProjects: LoyaltyProjects[];
    code: string;
  } | null;
  security: {
    twoFactorAuth: boolean;
    phoneNumber: string | null;
  };
  referralCode: string | null;
}

export interface ResponseInvestorReferralDto {
  referralProfitByMonth: ReferralProfitByMonth;
  currentReferralRank: CurrentReferralRank;
  referralProfit: ReferralProfit;
  code: string;
}

interface ConnectedAccounts {
  twitter: string | null;
  discord: string | null;
  telegram: string | null;
  email: string | null;
}

export interface InvestorProfileReferralInfo {
  levels: Level[];
  referralProfit: number;
  claimableReferralProfit: number;
  questProfit: number;
  loyaltyProjects: LoyaltyProjects[];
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

interface AlphaGuiltyIncome {
  totalTokens: number;
  currentLevel: Level;
  levels: Level[];
  namedLevels: NamedLevel[];
  referralIncome: number;
  alphaLoyalty: number;
}

interface AlphaLoyaltyIncome {
  alphaLoyalty: number;
  totalProjects: number;
  totalTasks: number;
  loyaltyProjects: LoyaltyProjects[];
}

interface AvailableReferralIncome {
  availableToClaim: number;
  referralIncomesLastMounth: number;
}

interface Level {
  number: number;
  tokensFrom: number;
  name: string;
}

interface NamedLevel {
  tokensFrom: number;
  name: string;
  place: string;
}

interface LoyaltyProjects {
  amount: number;
  loyaltyProjectsName: string;
}

interface ReferralInfoHistory {
  amount: number;
  createdAt: Date;
}

export interface ReferralRanksRule {
  profit: number;
  tokensFrom: number;
  name: string;
}

export interface ReferralByRanksRule {
  name: string;
  total: number;
  groupVolume: number;
}
