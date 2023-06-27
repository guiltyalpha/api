import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { constants } from '../../config/constants';
import { LoyaltyProject, QuestProgress } from '../../../db/entity';
import { Rewards, StickyMenuInvestorInfoLuckDraw } from '../../types/interfaces/loyalty';
import { questProgressModel, tokensStorageModel } from '../../../db/models';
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
  const questProgress = await questProgressModel.getByInvestorIdAndProjectId(investorId, loyaltyProject.id);

  if (!questProgress)
    return {
      status: 'notEligible',
      requiredPoints: loyaltyProject.body.luckyDrawRewards.luckyDrawThreshold,
    };

  return {
    requiredPoints: computeLuckyDrawRequiredPoints(loyaltyProject, questProgress),
    status: await computeLuckyDrawStatus(loyaltyProject, questProgress, investorId),
  };
};

export const computeLuckyDrawStatus = async (
  loyaltyProject: LoyaltyProject,
  questProgress: QuestProgress,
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

  return computeLuckyDrawRequiredPoints(loyaltyProject, questProgress) ? 'notEligible' : 'eligible';
};

const computeLuckyDrawRequiredPoints = (loyaltyProject: LoyaltyProject, questProgress: QuestProgress): number => {
  if (questProgress?.earnedPoints >= loyaltyProject.body.luckyDrawRewards.luckyDrawThreshold) return 0;

  return loyaltyProject.body.luckyDrawRewards.luckyDrawThreshold - questProgress?.earnedPoints;
};
