import axios from 'axios';
import { getConfig } from '../../config';
import { investorLevelsRuleModel } from '../../../db/models';
import { getNamedLevels } from '../investor';

const config = getConfig();
export const getReferralProfile = async (investorId: number) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/getReferralProfile/`, {
    investor_id: investorId,
    fields: ['available_to_claim', 'referral_level'],
  });
  const result = await response.data;
  if (result.available_to_claim < 0.01) {
    result.available_to_claim = 0;
  }

  return {
    referralProfit: result.referral_profit,
    claimableReferralProfit: result.available_to_claim,
    questProfit: result.quest_profit,
    referralCode: result.referral_code,
  };
};

export const addReferrerProfile = async (referrerCode, investorId: string) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/joinReferral/`, {
    investor_id: Number(investorId),
    referrer_code: referrerCode,
  });
  return response.data;
};

export const updateReferralProfile = async (investorId: number, increasedBy: number) => {
  await axios.post(`${config.REFERRAL_SERVICE_HOST}/updateQuestProfits/`, {
    investorId: investorId,
    increased_by: increasedBy,
  });
};

export const createReferralProfile = async (investorId: number) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/createProfile/`, {
    investor_id: investorId,
  });
  return response.data;
};

export const getReferralStats = async (investorId: number) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/getReferralStats/`, {
    investor_id: investorId,
  });
  const referralsCount =
    Array.isArray(response.data.referral_statistics) && response.data.referral_statistics.length
      ? response.data.referral_statistics.length.reduce((acc, item) => {
          return acc + item.referrals_count;
        })
      : 0;

  const profile = await axios.post(`${config.REFERRAL_SERVICE_HOST}/getReferralProfile/`, {
    investor_id: investorId,
    fields: ['group_volume', 'referral_code'],
  });
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number, avatar: level.avatar };
  });

  return {
    ReferralProfit: {
      referralProfit: response.data.referral_profit,
      referralsCount,
      referralsRanksCount: response.data.referral_statistics.length,
      groupVolume: profile.data.fields.group_volume,
      referralsByRanks: response.data.referral_statistics,
    },
    CurrentReferralRank: {
      currentRank: {
        level: response.data.referral_level,
        levelPercentage: response.data.referral_level_percentage,
      },
      nextRanks: response.data.next_levels,
      groupVolume: profile.data.fields.group_volume,
      groupVolumeForNextRank: response.data.current_level.max_value,
    },
    ReferralProfitByMonth: getReferralInfoHistory(response.data.profit_statistics),
    // referralProfit: ReferralProfit;
    code: profile.data.fields.referral_code,
    namedLevels: getNamedLevels(levels),
  };
};

const getReferralInfoHistory = async (profitStats: any): Promise<any> => {
  const currentDate = new Date();
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setFullYear(currentDate.getFullYear() - 1);

  const recentProfitFields = Object.entries(profitStats)
    .filter(([date]) => {
      const [month, year] = date.split('.');
      const dateValue = new Date(Number(year), Number(month) - 1);
      return dateValue >= twelveMonthsAgo && dateValue <= currentDate;
    })
    .map(([date, points]) => ({ date, points }));

  const totalPoints = recentProfitFields.reduce((sum, { points }) => sum + (points as number), 0);
  const averagePoints = totalPoints / recentProfitFields.length;

  return {
    referralProfitByMonth: recentProfitFields, // профит за месяц в течение последних 12 месяцев
    averageByMonth: averagePoints, // средний профит в месяц за последние 12 месяцев
  };
};

const getReferralInfoHistory = async (profitStats: any): Promise<any> => {
  const currentDate = new Date();
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setFullYear(currentDate.getFullYear() - 1);

  const recentProfitFields = Object.entries(profitStats)
    .filter(([date]) => {
      const [month, year] = date.split('.');
      const dateValue = new Date(Number(year), Number(month) - 1);
      return dateValue >= twelveMonthsAgo && dateValue <= currentDate;
    })
    .map(([date, points]) => ({ date, points }));

  const totalPoints = recentProfitFields.reduce((sum, { points }) => sum + (points as number), 0);
  const averagePoints = totalPoints / recentProfitFields.length;

  return {
    referralProfitByMonth: recentProfitFields, // профит за месяц в течение последних 12 месяцев
    averageByMonth: averagePoints, // средний профит в месяц за последние 12 месяцев
  };
};

export const getReferrerCode = async (investorId: number) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/getReferrerCode/`, {
    investor_id: investorId,
  });
  return response.data;
};

export const getClaimableAmount = async (investorId: number) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/getClaimableAmount/`, {
    investor_id: investorId,
  });
  return response.data;
};
