import { constants } from '../../config/constants';

import { taskProgressModel, tokensStorageModel } from '../../../db/models';
import { loyaltyProjectModel } from '../../../db/models';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { tokensStorageHistoryModel } from '../../../db/models';
import { TokensStorageHistoryTypes } from '../../types/interfaces';

import { QuestType, Rewards } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { getLuckyDrawCurrentPrizePool } from './luckyDraw.service';
import { loyaltyProjectTokensEarnRuleModel } from '../../../db/models';
import { getRewardsCurrentPrizePool } from './loyaltyProject';
import { LoyaltyProject } from '../../../db/entity';
import { claimGuaranteedRewards, getGuaranteedCurrentPrizePool } from './guaranteed.service';

export const claimAQTokens = async (loyaltyProjectsLinkTitle: string, investorId: number) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitleShort(loyaltyProjectsLinkTitle);
  const investorProgress = await taskProgressModel.getInvestorScoreboardInfo(loyaltyProject.id, investorId);
  const loyaltyProjectTokensEarnRules = await loyaltyProjectTokensEarnRuleModel.getAll();

  if (loyaltyProject.projectType === QuestType.LuckyDraw) {
    const rewards = await getLuckyDrawCurrentPrizePool(loyaltyProject.id, loyaltyProject.body, investorId);
    const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
    const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
    if (!alreadyClaimed) {
      await claimLuckyDrawRewards(loyaltyProject, investorId, rewards);
    }
    return true;
  } else if (loyaltyProject.projectType === QuestType.Guaranteed) {
    const rewards = await getGuaranteedCurrentPrizePool(loyaltyProject, investorId);
    const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
    const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
    if (!alreadyClaimed) {
      await claimGuaranteedRewards(loyaltyProject, investorId, rewards);
    }
    return true;
  } else {
    const rewards = getRewardsCurrentPrizePool(
      loyaltyProject.projectType,
      loyaltyProject.endAt,
      loyaltyProject.body,
      investorProgress.place,
      loyaltyProjectTokensEarnRules,
    );
    await claimScoreBoard(loyaltyProject, rewards, investorId);

    return true;
  }
};

const claimScoreBoard = async (loyaltyProject: LoyaltyProject, rewards: Rewards, investorId) => {
  const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
  const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  const aqTokenReward = rewards.tokens.find((token) => {
    return token.symbol === constants.defaultAQtoken.symbol;
  }) || { amount: 0 };
  if (!alreadyClaimed && aqTokenReward) {
    await updateReferralProfile(investorId, aqTokenReward.amount)
      .then(() => updateTokensStorage(investorId, aqTokenReward.amount))
      .then((tokenStorage) =>
        tokensStorageHistoryModel.updateTokensHistory({
          tokenAmount: aqTokenReward.amount,
          tokenStorageId: tokenStorage.id,
          type: TokensStorageHistoryTypes.loyaltyProject,
          loyaltyProjectId: loyaltyProject.id,
        }),
      );
  }
  return true;
};

const claimLuckyDrawRewards = async (loyaltyProject: LoyaltyProject, investorId: number, rewards: Rewards) => {
  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProject.id,
  );
  if (!luckyDrawProgress) {
    return false;
  }

  await Promise.all(
    rewards.tokens.map(async (token) => {
      await updateReferralProfile(investorId, token.amount)
        .then(() => updateTokensStorage(investorId, token.amount))
        .then((tokenStorage) =>
          tokensStorageHistoryModel.updateTokensHistory({
            tokenAmount: token.amount,
            tokenStorageId: tokenStorage.id,
            type: TokensStorageHistoryTypes.loyaltyProject,
            loyaltyProjectId: loyaltyProject.id,
          }),
        );
    }),
  );
  return true;
};

export const isClaimed = async (tokenStorageId: number, loyaltyProjectId: number) => {
  const storage = await tokensStorageHistoryModel.getByLoyaltyProjectId(tokenStorageId, loyaltyProjectId);
  return storage.length > 0;
};
