import { LoyaltyProject } from '../../../db/entity';
import { rewardModel, tokenAmountModel, tokenModel } from '../../../db/models';
import { CreateOrReplaceRewardsDto } from '../../types/dto/loyalty/LoyaltyProjectRewardDto';
import * as correlator from 'correlation-id';
import { logger } from '../logger';
import { QuestType } from '../../types/interfaces/loyalty';

const log = logger(__filename);

export const createRewards = async (rewards: CreateOrReplaceRewardsDto[], loyaltyProjectId: LoyaltyProject['id']) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'createRewards' });
  $log.trace({ props: { rewards, loyaltyProjectId } }, 'createRewards');

  await rewardModel.deleteAllByProjectIdFromLoyaltyProject(loyaltyProjectId);

  for (const reward of rewards) {
    const rewardData = {
      startPlace: reward.startPlace,
      endPlace: reward.endPlace,
      whitelisting: reward.whitelisting,
      loyaltyProjectId: loyaltyProjectId,
    };
    const createdReward = await rewardModel.createRewardsByProjectIdToLoyaltyProject(rewardData, loyaltyProjectId);
    if (!createdReward) throw new Error('Reward creation failure');
    for (const token of reward.tokens) {
      const exToken = await tokenModel.getById(token.id);
      if (!exToken) {
        throw new Error(`Token with token.id = ${token.id} doesn't exist `);
      }
      const tokenRewardData = {
        amount: token.amount,
        tokenId: exToken.id,
        rewardId: createdReward.id,
        token: exToken,
      };
      await tokenAmountModel.createInLoyaltyProject(tokenRewardData, createdReward.id, loyaltyProjectId);
    }
  }

  return rewardModel.getAllByLoyaltyProjectIdFromLoyaltyProject(loyaltyProjectId);
};
