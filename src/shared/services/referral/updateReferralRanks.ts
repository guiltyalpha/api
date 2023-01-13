import { referralRanksRuleModel } from '../../../db/models/referralRanksRuleModel';
import { referralInfoModel } from '../../../db/models/referralInfoModel';

export const updateReferralRanks = async () => {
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
