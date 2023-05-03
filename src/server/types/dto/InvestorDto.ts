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
  connectedAccounts: {
    twitter: string | null;
    discord: string | null;
    telegram: string | null;
    email: string | null;
  };
  referralInfo: {
    code: string;
    // alphaGultyIncome: {
    //   totalTokens: number;
    //   currentLevel: Level;
    //   levels: Level[];
    //   namedLevels: NamedLevel[];
    //   referralIncome: number;
    //   alphaLoyalty: number;
    // };
    // alphaLoyaltyIncome: {
    //   alphaLoyalty: number;
    //   totalProjects: number;
    //   totalTasks: number;
    //   loyaltyProjects: LoyaltyProjects[];
    // };
    // referralIncomeByMounth: {
    //   avarageByMounth: number;
    //   referralIncomeByMounth: ReferralInfoHistory[];
    // };
    // availableReferralIncome: {
    //   availableToClaim: number;
    //   referralIncomesLastMounth: number;
    // };
    // currentReferralRank: {
    //   currentRank: ReferralRanksRule;
    //   nextRanks: ReferralRanksRule[];
    //   referralRankReachedVolume: number;
    //   volumeForNextRank: number;
    // };
    // monthlyReferralVolume: {
    //   monthlyReferralVolume: number;
    //   referralTotal: number;
    //   ranksTotal: number;
    //   currentProfit: number;
    //   monthlyGroupVolume: number;
    //   referralsByRanks: ReferralByRanksRule[];
    // };
  };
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
  gropVolume: number;
}
