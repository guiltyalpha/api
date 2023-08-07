import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { constants } from '../../config/constants';
import { Rewards, StickyMenuInvestorInfoLuckDraw } from '../../../db/types/interfaces/loyalty';
import { taskProgressModel, tokensStorageModel } from '../../../db/models';
import { isClaimed } from './loyaltyProjectClaim';
import { LoyaltyProjectBody } from '../../../db/types/interfaces/loyalty';

export const getLuckyDrawCurrentPrizePool = async (
  loyaltyProjectId: number,
  body: LoyaltyProjectBody,
  investorId?: number,
) => {
  const initRewardPool: Rewards = {
    tokens: [],
  };

  if (!investorId) return initRewardPool;

  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProjectId,
  );

  const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
  const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProjectId);

  if (!luckyDrawProgress || alreadyClaimed) {
    return initRewardPool;
  }

  const rewards = body.luckyDrawRewards.rewards;

  rewards.forEach((reward) => {
    if (reward.whitelisting) initRewardPool.whitelisting = true;

    reward.tokens.forEach((tokenAmountReward) => {
      const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        initRewardPool.tokens[tokenIndex].amount = tokenAmountReward.amount;
      }
    });
  });

  if (body.luckyDrawRewards.minTokenAmount > 0) {
    initRewardPool.tokens.push({
      symbol: constants.defaultAQtoken.symbol,
      amount: body.luckyDrawRewards.minTokenAmount,
      logo: null,
    });
  }
  return initRewardPool;
};

export const getUserLuckyDrawInfo = async (
  investorId: number,
  endAt: Date | null,
  completed: boolean,
  id: number,
  threshold: number,
): Promise<StickyMenuInvestorInfoLuckDraw> => {
  const earnedPoints = await taskProgressModel.getEarnedPoints(id, investorId);

  return {
    requiredPoints: computeLuckyDrawRequiredPoints(threshold, earnedPoints),
    status: await computeLuckyDrawStatus(endAt, completed, id, threshold, earnedPoints, investorId),
  };
};

export const computeLuckyDrawStatus = async (
  endAt: Date | null,
  completed: boolean,
  id: number,
  threshold: number,
  earnedPoints: number,
  investorId: number,
): Promise<StickyMenuInvestorInfoLuckDraw['status']> => {
  if (endAt && new Date().getTime() >= new Date(endAt).getTime() && completed) {
    const winner = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(investorId, id);
    return winner ? 'winner' : 'loser';
  }

  return computeLuckyDrawRequiredPoints(threshold, earnedPoints) ? 'notEligible' : 'eligible';
};

const computeLuckyDrawRequiredPoints = (threshold: number, earnedPoints: number): number => {
  if (earnedPoints >= threshold) return 0;

  return threshold - earnedPoints;
};
