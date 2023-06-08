import { constants } from '../../config/constants';

import { tokensStorageModel } from '../../../db/models/tokensStorageModel';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { tokensStorageHistoryModel } from '../../../db/models/tokensStorageHistoryModel';
import { TokensStorageHistoryTypes } from '../../types/interfaces';

import { ProjectType, Rewards } from '../../types/interfaces/loyalty';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { getLuckyDrawCurrentPrizePool } from './luckyDraw.service';
import { loyaltyProjectTokensEarnRuleModel, questProgressModel } from '../../../db/models';
import { getRewardsCurrentPrizePool } from './loyaltyProject';
import { LoyaltyProject } from '../../../db/entity';
import { logger } from '../logger';

const log = logger(__filename);

export const claimAQTokens = async (loyaltyProjectsLinkTitle: string, investorId: number) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitleShort(loyaltyProjectsLinkTitle);
  const investorProgress = await questProgressModel.getStatsByProjectIdAndInvestorId(loyaltyProject.id, investorId);
  const loyaltyProjectTokensEarnRules = await loyaltyProjectTokensEarnRuleModel.getAll();

  const rewards =
    loyaltyProject.projectType === ProjectType.LuckyDraw
      ? await getLuckyDrawCurrentPrizePool(loyaltyProject, investorId)
      : getRewardsCurrentPrizePool(loyaltyProject, investorProgress.place, loyaltyProjectTokensEarnRules);

  if (loyaltyProject.projectType === ProjectType.LuckyDraw) {
    const luckyDraw = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(investorId, loyaltyProject.id);
    if (!luckyDraw?.isClaimed) {
      await claimLuckyDrawRewards(loyaltyProject, investorId);
    }
    return true;
  }

  await claimScoreBoard(loyaltyProject, rewards, investorId);

  return true;
};

const claimScoreBoard = async (loyaltyProject: LoyaltyProject, rewards: Rewards, investorId) => {
  const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
  const alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  const aqTokenReward = rewards.tokens.find((token) => {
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

const claimLuckyDrawRewards = async (loyaltyProject: LoyaltyProject, investorId: number) => {
  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProject.id,
  );
  if (!luckyDrawProgress) {
    return false;
  }

  await Promise.all(
    loyaltyProject?.body.luckyDrawRewards.rewards.map(async (reward) => {
      await Promise.all(
        reward.tokens.map(async (token) => {
          await updateReferralProfile(investorId, token.amount).catch(
            logError('Error in LuckyDraw Claim => updateReferralProfile => '),
          );

          const tokenStorage = await updateTokensStorage(investorId, token.amount).catch(
            logError('Error in LuckyDraw Claim => updateTokensStorage => '),
          );

          if (tokenStorage) {
            await tokensStorageHistoryModel
              .updateTokensHistory(
                token.amount,
                tokenStorage.id,
                TokensStorageHistoryTypes.loyaltyProject,
                loyaltyProject.id,
              )
              .catch(logError('Error in LuckyDraw Claim => updateTokensHistory => '));
          }
        }),
      );
      await luckyDrawProgressModel
        .setIsClaimed(luckyDrawProgress.id, investorId)
        .catch(logError('Error in LuckyDraw Claim => setIsClaimed'));
    }),
  );
  return true;
};

export const isClaimed = async (tokenStorageId: number, loyaltyProjectId: number) => {
  const storage = await tokensStorageHistoryModel.getByLoyaltyProjectId(tokenStorageId, loyaltyProjectId);
  return storage.length > 0;
};

const logError = (desc: string) => (e) => log.error(desc, e);
