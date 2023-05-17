import axios from 'axios';
import { getConfig } from '../../config';
import { ReferralByRanksRule, ReferralRanksRule } from '../../types/dto/InvestorDto';

const config = getConfig();
export const getReferralProfile = async (investorId: number) => {
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/getReferralProfile/`, {
    investorId,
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
  const response = await axios.post(`${config.REFERRAL_SERVICE_HOST}/createProfile/`, {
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
  const referralsCount = response.data.referral_statistics.reduce((acc, item) => {
    return acc + item.referrals_count;
  });

  return {
    ReferralProfit: {
      referralProfit: response.data.referral_profit,
      referralsCount,
      referralsRanksCount: response.data.referral_statistics.length,
      //TODO from referralProfile
      //groupVolume: response.data
      referralsByRanks: response.data.referral_statistics,
    },
    CurrentReferralRank: {
      currentRank: {
        level: response.data.referral_level,
        levelPercentage: response.data.referral_level_percentage,
      },
      nextRanks: response.data.next_levels,
      //TODO from referralProfile
      //   groupVolume: number;
      groupVolumeForNextRank: response.data.current_level.max_value,
    },
    ReferralProfitByMonth: {
      //   averageByMonth: number; // средний профит в месяц за последние 12 месяцев
      //   referralProfitByMonth: ReferralInfoHistory[]; // профит за месяц в течение последних 12 месяцев
    },
    // referralProfit: ReferralProfit;
    //TODO for getReferrerProfile
    //code: response.data.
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
