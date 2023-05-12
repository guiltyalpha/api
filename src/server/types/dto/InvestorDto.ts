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
    referralIncomeByMonth: ReferralIncomeByMounth
    availableReferralIncome: AvailableReferralIncome;
    currentReferralRank: CurrentReferralRank;
    monthlyReferralVolume: MonthlyReferralVolume;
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
    alphaGuiltyIncome: AlphaGuiltyIncome;
    alphaLoyaltyIncome: AlphaLoyaltyIncome;
    availableReferralIncome: AvailableReferralIncome;
    code: string;
  };
  referralCode: string | null;
  security: {
    twoFactorAuth: boolean;
    phoneNumber: string | null;
  };
}

export interface ResponseInvestorReferralDto {
  referralIncomeByMonth: ReferralIncomeByMounth;
  currentReferralRank: CurrentReferralRank;
  monthlyReferralVolume: MonthlyReferralVolume;
  code: string;
}

interface ConnectedAccounts {
  twitter: string | null;
  discord: string | null;
  telegram: string | null;
  email: string | null;
}

export interface InvestorProfileReferralInfo {
  alphaGuiltyIncome: AlphaGuiltyIncome;
  alphaLoyaltyIncome: AlphaLoyaltyIncome;
  availableReferralIncome: AvailableReferralIncome;
  code: string;
};

interface ReferralIncomeByMounth {
  averageByMonth: number;
  referralIncomeByMonth: ReferralInfoHistory[];
};

interface CurrentReferralRank {
  currentRank: ReferralRanksRule;
  nextRanks: ReferralRanksRule[];
  allRanks: ReferralRanksRule[];
  referralRankReachedVolume: number;
  volumeForNextRank: number;
};

interface MonthlyReferralVolume {
  monthlyReferralVolume: number;
  referralTotal: number;
  ranksTotal: number;
  currentProfit: number;
  monthlyGroupVolume: number;
  referralsByRanks: ReferralByRanksRule[];
};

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
  referralIncomesLastMonth: number;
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
