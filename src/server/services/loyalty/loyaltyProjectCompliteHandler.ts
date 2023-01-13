import { calculateProfitTable } from './loyaltyProjectTokensEarnRule';
import { updateTokensStorage } from '../tokenStorage';

import { tokensStorageHistoryModel } from '../../models/tokensStorageHistoryModel';
import { referralInfoModel } from '../../models/referralInfoModel';
import { loyaltyProjectModel } from '../../models/loyaltyProjectModel';
import { referralRanksRuleModel } from '../../models/referralRanksRuleModel';
import { TokensStorageHistoryTypes } from '../../../shared/types/interfaces';

export const handleCompletedLoyaltyProjects = async () => {
  await updateTokenAmount();
  await updateReferralRanks();
  await updateMonthlyReferralValue();
};

const updateTokenAmount = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getActive();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      const scoreBoard = loyaltyProject.loyaltyProjectProgresses.sort((a, b) => b.earnedPoints - a.earnedPoints);
      const rules = await calculateProfitTable(loyaltyProject.tokensAmount, scoreBoard.length);
      for (const rule of rules) {
        const loyaltyProjectProgresses = scoreBoard.filter(
          (place, index) => index + 1 >= rule.startPlace && index + 1 <= rule.endPlace,
        );
        for (const loyaltyProjectProgress of loyaltyProjectProgresses) {
          const tokenStorage = await updateTokensStorage(loyaltyProjectProgress.investorId, rule.rewardPerPlace);

          await tokensStorageHistoryModel.updateTokensHistory(
            rule.rewardPerPlace,
            tokenStorage.id,
            TokensStorageHistoryTypes.loyaltyProject,
            loyaltyProject.id,
          );
          await updateReferralInfo(loyaltyProjectProgress.investorId, rule.rewardPerPlace);
        }
      }
      loyaltyProject.complited = true;
      await loyaltyProjectModel.update(loyaltyProject);
    }
  }
};

const updateReferralInfo = async (investorId: number, tokenAmount: number) => {
  const referralInfo = await referralInfoModel.getByInvestorId(investorId);
  referralInfo.personalVolume += tokenAmount;
  await referralInfoModel.update(referralInfo);
  if (referralInfo.referrersGroupIds.length > 0) {
    const referrersGroup = await referralInfoModel.getByReferrersIds(referralInfo.referrersGroupIds);
    for (const referrer of referrersGroup) {
      referrer.groupVolume += tokenAmount;
      await referralInfoModel.update(referrer);
    }
  }
};

const updateReferralRanks = async () => {
  const referralRules = await referralRanksRuleModel.getAll();
  const referralInfos = await referralInfoModel.getAll();
  for (const referralInfo of referralInfos) {
    const sortedReferrals = referralInfo.referrals.sort((a, b) => {
      return a.groupVolume - b.groupVolume;
    });
    const referralData = sortedReferrals.map((r) => {
      return { fullVolume: r.groupVolume + r.personalVolume };
    });
    for (const rule of referralRules) {
      let referralRankVolume = 0;
      let rankVolum = rule.tokensFrom;
      const maxChank = rankVolum / 2;
      for (const referral of referralData) {
        if (referral.fullVolume > 0 && rankVolum != 0) {
          if (referral.fullVolume >= maxChank && rankVolum >= maxChank) {
            rankVolum -= maxChank;
            referral.fullVolume -= maxChank;
            referralRankVolume += maxChank;
          } else if (referral.fullVolume < rankVolum) {
            rankVolum -= referral.fullVolume;
            referralRankVolume += referral.fullVolume;
            referral.fullVolume = 0;
          } else if (referral.fullVolume > rankVolum) {
            referral.fullVolume -= rankVolum;
            referralRankVolume += rankVolum;
            rankVolum = 0;
          }
        }
        if (rankVolum == 0) {
          referralInfo.referralRanksRule = rule;
          referralInfo.referralRankReachedVolume = referralRankVolume;
          break;
        }
      }
      if (rankVolum > 0) {
        break;
      }
    }
    await referralInfoModel.update(referralInfo);
  }
};

const updateMonthlyReferralValue = async () => {
  let monthlyRefferalVolume = 0;
  const referralInfos = await referralInfoModel.getAll();
  for (const referralInfo of referralInfos) {
    if (referralInfo.referralRanksRule) {
      const mainProfit = referralInfo.referralRanksRule.profit;
      for (const referral of referralInfo.referrals) {
        monthlyRefferalVolume += (referral.personalVolume / 100) * mainProfit;
        if (referral.referralRanksRule) {
          const subProfit = mainProfit - referral.referralRanksRule.profit;
          monthlyRefferalVolume += (referral.groupVolume / 100) * subProfit;
        }
        referralInfo.monthlyReferralVolume = parseInt(monthlyRefferalVolume.toFixed(0));
      }
      await referralInfoModel.update(referralInfo);
    }
  }
};
