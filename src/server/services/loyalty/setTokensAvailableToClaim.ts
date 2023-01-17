import { referralInfoModel } from '../../../db/models/referralInfoModel';

export const setTokensAvailableToClaim = async () => {
  const referralInfos = await referralInfoModel.getWithGroupVolume();

  return await Promise.all(
    referralInfos.map(async (referralInfo) => {
      // TODO: Remove Referal Rank
      referralInfo.availableToClaim = referralInfo.monthlyReferralVolume;
      referralInfo.groupVolume = 0;
      referralInfo.personalVolume = 0;
      referralInfo.monthlyReferralVolume = 0;
      return referralInfoModel.update(referralInfo);
    }),
  );
};
