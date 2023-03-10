import { referralInfoModel, referralRanksRuleModel } from '../../../db/models';

export const setTokensAvailableToClaim = async () => {
  const referralInfos = await referralInfoModel.getWithPersonalGroupVolume();
  const initRank = await referralRanksRuleModel.getInitRank();

  return await Promise.all(
    referralInfos.map(async (referralInfo) => {
      referralInfo.availableToClaim = referralInfo.monthlyReferralVolume;
      // if (initRank) {
      //   referralInfo.referralRanksRule = initRank;
      // }
      // referralInfo.groupVolume = 0;
      // referralInfo.personalVolume = 0;
      // referralInfo.monthlyReferralVolume = 0;
      return referralInfoModel.update(referralInfo);
    }),
  );
};
