import { loyaltyProjectModel, tokensStorageHistoryModel } from '../../../db/models';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { TokensStorageHistoryTypes } from '../../types/interfaces';
import { logger } from '../logger';
import { constants } from '../../config/constants';
import { LoyaltyProject } from '../../../db/entity';
import { Rewards } from '../../types/interfaces/loyalty';
import { getAQTokenRewardByPlace } from './loyaltyProjectTokensEarnRuleModel';

const log = logger(__filename);

export const claimLuckyDrawRewards = async (investorId: number, loyaltyProjectId: number) => {
  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProjectId,
  );
  if (!luckyDrawProgress) {
    return false;
  }

  const project = await loyaltyProjectModel.getById(loyaltyProjectId);

  project?.body.luckyDrawRewards.rewards.map(async (reward) => {
    reward.tokens.map(async (token) => {
      if (token.token.symbol === constants.defaultAQtoken.symbol) {
        await updateReferralProfile(investorId, token.amount).catch(
          logError('Error in LuckyDraw Claim => updateReferralProfile => '),
        );

        const tokenStorage = await updateTokensStorage(investorId, token.amount).catch(
          logError('Error in LuckyDraw Claim => updateTokensStorage => '),
        );

        if (tokenStorage) {
          await tokensStorageHistoryModel
            .updateTokensHistory(token.amount, tokenStorage.id, TokensStorageHistoryTypes.loyaltyProject, project.id)
            .catch(logError('Error in LuckyDraw Claim => updateTokensHistory => '));
        }
      }
    });
    await luckyDrawProgressModel
      .setIsClaimed(luckyDrawProgress.id, investorId)
      .catch(logError('Error in LuckyDraw Claim => setIsClaimed'));
  });
  return true;
};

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

  if (!luckyDrawProgress || !projectEnded) {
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

const logError = (desc: string) => (e) => log.error(desc, e);
