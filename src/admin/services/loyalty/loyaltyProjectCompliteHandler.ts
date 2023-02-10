import { tokensStorageHistoryModel } from '../../../db/models/tokensStorageHistoryModel';
import { referralInfoModel } from '../../../db/models/referralInfoModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { TokensStorageHistoryTypes } from '../../../shared/types/interfaces';

import { updateReferralRanks } from '../../../shared/services/referral/updateReferralRanks';
import { calculateProfitTable } from '../../../shared/services/loyaltyProjectTokensEarnRule';
import { updateTokensStorage } from '../../../shared/services/tokenStorage';

export const handleCompletedLoyaltyProjects = async () => {
  const activeProjects = await updateTokenAmount();
  if (activeProjects.length > 0) {
    await updateReferralRanks();
    await updateMonthlyReferralValue();
  }
};

const updateTokenAmount = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getActive();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      const scoreBoard = loyaltyProject.loyaltyProjectProgresses.sort((a, b) => b.earnedPoints - a.earnedPoints);
      const rules = await calculateProfitTable(loyaltyProject.tokensAmount);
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
  return loyaltyProjects;
};

const updateReferralInfo = async (investorId: number, tokenAmount: number) => {
  const referralInfo = await referralInfoModel.getByInvestorId(investorId);
  referralInfo.personalVolume = parseFloat((referralInfo.personalVolume + tokenAmount).toFixed(2));
  await referralInfoModel.update(referralInfo);
  if (referralInfo.referrersGroupIds.length > 0) {
    const referrersGroup = await referralInfoModel.getByReferrersIds(referralInfo.referrersGroupIds);
    for (const referrer of referrersGroup) {
      referrer.groupVolume = parseFloat((referrer.groupVolume + tokenAmount).toFixed(2));
      await referralInfoModel.update(referrer);
    }
  }
};

const updateMonthlyReferralValue = async () => {
  const referralInfos = await referralInfoModel.getAll();
  for (const referralInfo of referralInfos) {
    console.log('-------------referralInfo ', referralInfo.id);
    if (referralInfo.referralRanksRule && referralInfo.referralRanksRule.profit > 0) {
      const mainProfit = referralInfo.referralRanksRule.profit;
      console.log('mainProfit ', mainProfit);
      for (const referral of referralInfo.referrals) {
        console.log('referral ', referral.id);
        console.log('referral.personalVolume ', referral.personalVolume);
        let monthlyRefferalVolume = Number(((referral.personalVolume / 100) * mainProfit).toFixed(2));
        console.log('1.monthlyRefferalVolume ', monthlyRefferalVolume);
        console.log('referral.referralRanksRule ', referral.referralRanksRule);
        if (referral.referralRanksRule) {
          const subProfit = mainProfit - referral.referralRanksRule.profit;
          console.log('subProfit ', subProfit);
          if (subProfit > 0) {
            console.log('referral.groupVolume ', referral.groupVolume);
            monthlyRefferalVolume += Number(((referral.groupVolume / 100) * subProfit).toFixed(2));
            console.log('2.monthlyRefferalVolume ', monthlyRefferalVolume);
          }
        }
        referralInfo.monthlyReferralVolume += Number(monthlyRefferalVolume.toFixed(2));
        console.log('referralInfo.monthlyReferralVolume ', referralInfo.monthlyReferralVolume);
      }
      await referralInfoModel.update(referralInfo);
    }
  }
};
