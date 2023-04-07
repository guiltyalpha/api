import { referralInfoModel } from '../../../../db/models/referralInfoModel';

import { updateReferralRanks } from '../../referral/updateReferralRanks';
import { questProjectModel, QuestProjectModel } from '../../../../db/models/v2/questProjectModel.model';
class QuestProjectCompileHandlerService {
  constructor(private readonly questProjectModel: QuestProjectModel) {}
  async handleCompletedLoyaltyProjects() {
    const activeProjects = await this.updateTokenAmount();
    if (activeProjects.length > 0) {
      await updateReferralRanks();
      await this.updateMonthlyReferralValue();
    }
  }

  async updateTokenAmount() {
    const loyaltyProjects = await this.questProjectModel.getActive();
    if (loyaltyProjects.length > 0) {
      for (const loyaltyProject of loyaltyProjects) {
        loyaltyProject.complited = true;
        await this.questProjectModel.update(loyaltyProject);
      }
    }
    return loyaltyProjects;
  }

  async updateMonthlyReferralValue() {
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
  }
}

export const questProjectCompileHandlerService = new QuestProjectCompileHandlerService(questProjectModel);
