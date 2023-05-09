import { referralInfoModel } from '../../../db/models/referralInfoModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';

import { updateReferralRanks } from '../referral/updateReferralRanks';

export const handleCompletedLoyaltyProjects = async () => {
  await makeCompleted();
  await updateReferralRanks();
  await updateMonthlyReferralValue();
};

const makeCompleted = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getCompleted();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      loyaltyProject.completed = true;
      await loyaltyProjectModel.update(loyaltyProject);
    }
  }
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
