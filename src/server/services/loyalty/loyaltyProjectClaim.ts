import { constants } from '../../config/constants';

import { tokensStorageModel } from '../../../db/models/tokensStorageModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { tokensStorageHistoryModel } from '../../../db/models/tokensStorageHistoryModel';
import { TokensStorageHistoryTypes } from '../../types/interfaces';

import { Rewards } from '../../types/interfaces/loyalty';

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
    await updateReferralProfile(investorId, aqTokenReward.amount);

    const tokenStorage = await updateTokensStorage(investorId, aqTokenReward.amount);

    await tokensStorageHistoryModel.updateTokensHistory(
      aqTokenReward.amount,
      tokenStorage.id,
      TokensStorageHistoryTypes.loyaltyProject,
      loyaltyProject.id,
    );
  }

  return true;
};

export const claimLuckyDrawTokens = async (
  loyaltyProjectsLinkTitle: string,
  investorId: number,
  rewards: Rewards,
) => {};

export const isClaimed = async (tokenStorageId: number, loyaltyProjectId: number) => {
  const storage = await tokensStorageHistoryModel.getByLoyaltyProjectId(tokenStorageId, loyaltyProjectId);
  return storage.length > 0;
};
