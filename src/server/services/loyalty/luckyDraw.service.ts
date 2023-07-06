import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { constants } from '../../config/constants';
import { LoyaltyProject } from '../../../db/entity';
import { Rewards, StickyMenuInvestorInfoLuckDraw } from '../../types/interfaces/loyalty';
import { taskProgressModel, tokensStorageModel } from '../../../db/models';
import { isClaimed } from './loyaltyProjectClaim';

export const getLuckyDrawCurrentPrizePool = async (loyaltyProject: LoyaltyProject, investorId?: number) => {
  const initRewardPool: Rewards = {
    tokens: [],
  };

  if (!investorId) return initRewardPool;

  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProject.id,
  );

  const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
  const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);

  if (!luckyDrawProgress || alreadyClaimed) {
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

export const getUserLuckyDrawInfo = async (
  investorId: number,
  loyaltyProject: LoyaltyProject,
): Promise<StickyMenuInvestorInfoLuckDraw> => {
  const earnedPoints = await taskProgressModel.getEarnedPoints(loyaltyProject.id, investorId);

  return {
    requiredPoints: computeLuckyDrawRequiredPoints(loyaltyProject, earnedPoints),
    status: await computeLuckyDrawStatus(loyaltyProject, earnedPoints, investorId),
  };
};

export const computeLuckyDrawStatus = async (
  loyaltyProject: LoyaltyProject,
  earnedPoints: number,
  investorId: number,
): Promise<StickyMenuInvestorInfoLuckDraw['status']> => {
  if (
    loyaltyProject.endAt &&
    new Date().getTime() >= new Date(loyaltyProject.endAt).getTime() &&
    loyaltyProject.completed
  ) {
    const winner = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(investorId, loyaltyProject.id);
    return winner ? 'winner' : 'loser';
  }

  return computeLuckyDrawRequiredPoints(loyaltyProject, earnedPoints) ? 'notEligible' : 'eligible';
};

const computeLuckyDrawRequiredPoints = (loyaltyProject: LoyaltyProject, earnedPoints: number): number => {
  if (earnedPoints >= loyaltyProject.body.luckyDrawRewards.luckyDrawThreshold) return 0;

  return loyaltyProject.body.luckyDrawRewards.luckyDrawThreshold - earnedPoints;
};
