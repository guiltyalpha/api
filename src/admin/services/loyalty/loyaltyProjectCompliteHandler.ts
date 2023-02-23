import { referralInfoModel } from '../../../db/models/referralInfoModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';

import { updateReferralRanks } from '../../../shared/services/referral/updateReferralRanks';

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

      loyaltyProject.complited = true;
      await loyaltyProjectModel.update(loyaltyProject);
    }
  }
  return loyaltyProjects;
};

const updateMonthlyReferralValue = async () => {
  const referralInfos = await referralInfoModel.getAll();
  for (const referralInfo of referralInfos) {
    if (referralInfo.referralRanksRule && referralInfo.referralRanksRule.profit > 0) {
      const mainProfit = referralInfo.referralRanksRule.profit;
      for (const referral of referralInfo.referrals) {
        let monthlyRefferalVolume = Number(((referral.personalVolume / 100) * mainProfit).toFixed(2));
        if (referral.referralRanksRule) {
          const subProfit = mainProfit - referral.referralRanksRule.profit;
          if (subProfit > 0) {
            monthlyRefferalVolume += Number(((referral.groupVolume / 100) * subProfit).toFixed(2));
          }
        }
        referralInfo.monthlyReferralVolume += Number(monthlyRefferalVolume.toFixed(2));
      }
      await referralInfoModel.update(referralInfo);
    }
  }
};
