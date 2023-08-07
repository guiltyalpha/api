import { constants } from '../../config/constants';
import { LoyaltyProject, LoyaltyReward } from '../../../db/entity';
import { Rewards } from '../../../db/types/interfaces/loyalty';
import { taskProgressModel, tokensStorageHistoryModel } from '../../../db/models';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { TokensStorageHistoryTypes } from '../../../db/types/interfaces/interface-index';

export const getGuaranteedCurrentPrizePool = async (loyaltyProject: LoyaltyProject, investorId?: number) => {
  const initRewardPool: Rewards = {
    tokens: [],
    whitelisting: false,
  };

  const completedTasks = await taskProgressModel.getByInvestorAndProjectId(investorId, loyaltyProject.id);

  if (!investorId) {
    return initRewardPool;
  }

  if (!completedTasks) {
    return initRewardPool;
  }

  const totalEarnedPoints = completedTasks.reduce((sum, completedTask) => sum + completedTask.earnedPoints, 0);

  if (totalEarnedPoints >= loyaltyProject.body.guaranteedRewards.guaranteedThreshold) {
    initRewardPool.tokens.push({
      symbol: constants.defaultAQtoken.symbol,
      amount: loyaltyProject.body.guaranteedRewards.minTokenAmount,
      logo: null,
    });
  }

  return initRewardPool;
};

export const claimGuaranteedRewards = async (
  loyaltyProject: LoyaltyProject,
  investorId: number,
  aqRewards: LoyaltyReward[],
) => {
  await Promise.all(
    aqRewards.map(async (reward) => {
      await updateReferralProfile(investorId, reward.amount)
        .then(() => updateTokensStorage(investorId, reward.amount))
        .then((tokenStorage) =>
          tokensStorageHistoryModel.updateTokensHistory({
            tokenAmount: reward.amount,
            tokenStorageId: tokenStorage.id,
            type: TokensStorageHistoryTypes.loyaltyProject,
            loyaltyProjectId: loyaltyProject.id,
          }),
        );
    }),
  );
  return true;
};
