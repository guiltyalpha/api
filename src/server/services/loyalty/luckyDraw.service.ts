import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { constants } from '../../config/constants';
import { LoyaltyProject } from '../../../db/entity';
import { Rewards } from '../../types/interfaces/loyalty';

export const getLuckyDrawCurrentPrizePool = async (loyaltyProject: LoyaltyProject, investorId?: number) => {
  const initRewardPool: Rewards = {
    tokens: [],
  };

  if (!investorId) return initRewardPool;

  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProject.id,
  );

  const projectEnded = loyaltyProject.endAt < new Date(Date.now());

  if (!luckyDrawProgress || luckyDrawProgress.isClaimed || !projectEnded) {
    return initRewardPool;
  }

  const rewards = loyaltyProject.body.luckyDrawRewards.rewards;

  rewards.forEach((reward) => {
    if (reward.whitelisting) initRewardPool.whitelisting = true;

    reward.tokens.forEach((tokenAmountReward) => {
      const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        initRewardPool.tokens[tokenIndex].amount = tokenAmountReward.amount;
      }
    });
  });

  if (loyaltyProject.body.luckyDrawRewards.minTokenAmount > 0) {
    initRewardPool.tokens.push({
      symbol: constants.defaultAQtoken.symbol,
      amount: loyaltyProject.body.luckyDrawRewards.minTokenAmount,
      logo: null,
    });
  }
  return initRewardPool;
};
