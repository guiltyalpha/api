import { calculateProfitTable } from './loyaltyProjectTokensEarnRule';
import { updateTokensStorage } from '../tokenStorage';

import { tokensStorageHistoryModel } from '../../../db/models/tokensStorageHistoryModel';
import { referralInfoModel } from '../../../db/models/referralInfoModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { TokensStorageHistoryTypes } from '../../../shared/types/interfaces';

import { updateReferralRanks } from '../../../shared/services/referral/updateReferralRanks';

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
};

const updateReferralInfo = async (investorId: number, tokenAmount: number) => {
  const referralInfo = await referralInfoModel.getByInvestorId(investorId);
  referralInfo.personalVolume = parseFloat((referralInfo.personalVolume + tokenAmount).toFixed(2));
  await referralInfoModel.update(referralInfo);
  if (referralInfo.referrersGroupIds.length > 0) {
    const referrersGroup = await referralInfoModel.getByReferrersIds(referralInfo.referrersGroupIds);
    for (const referrer of referrersGroup) {
      referrer.groupVolume = Number(
        (referrer.groupVolume + parseFloat((referralInfo.groupVolume + tokenAmount).toFixed(2))).toFixed(2),
      );
      await referralInfoModel.update(referrer);
    }
  }
};

const updateMonthlyReferralValue = async () => {
  console.log('RUN updateMonthlyReferralValu');
  let monthlyRefferalVolume = 0;
  const referralInfos = await referralInfoModel.getAll();
  for (const referralInfo of referralInfos) {
    if (referralInfo.referralRanksRule) {
      const mainProfit = referralInfo.referralRanksRule.profit;
      console.log('mainProfit: ', mainProfit);
      for (const referral of referralInfo.referrals) {
        console.log('referral.id: ', referral.id);
        console.log('referral.personalVolume: ', referral.personalVolume);
        console.log('(referral.personalVolume / 100): ', referral.personalVolume / 100);
        console.log(
          'Number((monthlyRefferalVolume + (referral.personalVolume / 100) * mainProfit).toFixed(2),)',
          Number((monthlyRefferalVolume + (referral.personalVolume / 100) * mainProfit).toFixed(2)),
        );
        monthlyRefferalVolume = Number(
          (monthlyRefferalVolume + (referral.personalVolume / 100) * mainProfit).toFixed(2),
        );
        console.log('monthlyRefferalVolume1: ', monthlyRefferalVolume);
        if (referral.referralRanksRule) {
          const subProfit = mainProfit - referral.referralRanksRule.profit;

          console.log('mainProfit: ', mainProfit);
          console.log('subProfit: ', subProfit);

          monthlyRefferalVolume = Number((monthlyRefferalVolume + (referral.groupVolume / 100) * subProfit).toFixed(2));
          console.log('monthlyRefferalVolume2: ', monthlyRefferalVolume);
        }
        referralInfo.monthlyReferralVolume = Number(monthlyRefferalVolume.toFixed(2));
        console.log('referralInfo.monthlyReferralVolume: ', referralInfo.monthlyReferralVolume);
      }
      await referralInfoModel.update(referralInfo);
    }
  }
};
