import { constants } from '../../../shared/constants';

import { tokensStorageModel } from '../../../db/models/tokensStorageModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { referralInfoModel } from '../../../db/models/referralInfoModel';

import { updateTokensStorage } from '../../../shared/services/tokenStorage';
import { tokensStorageHistoryModel } from '../../../db/models/tokensStorageHistoryModel';
import { TokensStorageHistoryTypes } from '../../../shared/types/interfaces';

import { Rewards } from '../../../shared/types/interfaces/loyalty';

export const claimAQTokens = async (loyaltyProjectsLinkTitle: string, investorId: number, rewards: Rewards) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitleShort(loyaltyProjectsLinkTitle);
  const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
  const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  const aqTokenReward = rewards.tokens.find((token) => {
    console.log(token.symbol);
    console.log(constants.defaultAQtoken.symbol);
    return token.symbol === constants.defaultAQtoken.symbol;
  }) || { amount: 0 };
  if (!alreadyClaimed && aqTokenReward) {
    const tokenStorage = await updateTokensStorage(investorId, aqTokenReward.amount);

    await tokensStorageHistoryModel.updateTokensHistory(
      aqTokenReward.amount,
      tokenStorage.id,
      TokensStorageHistoryTypes.loyaltyProject,
      loyaltyProject.id,
    );
    await updateReferralInfo(investorId, aqTokenReward.amount);
  }

  return true;
};

export const isClaimed = async (tokenStorageId: number, loyaltyProjectId: number) => {
  const sotrage = await tokensStorageHistoryModel.getByLoyaltyProjectId(tokenStorageId, loyaltyProjectId);
  return sotrage.length > 0 ? true : false;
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
