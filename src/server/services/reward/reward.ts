import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { getRewardVerified } from '../blockchain/reward/alphaTreasury';

export const updateVerified = async (questId: number) => {
  const rewards = await loyaltyRewardModel.getAllByProjectId(questId);
  if (!rewards.length) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Quest rewards not found');

  const groupedRewards: Record<string, number[]> = {};

  for (const reward of rewards) {
    if (!groupedRewards[reward.contract.chainId]) {
      groupedRewards[reward.contract.chainId] = [reward.id];
    } else {
      groupedRewards[reward.contract.chainId].push(reward.id);
    }
  }

  const result: Record<string, { rewardId: number; isVerified: boolean }[]> = {};
  for (const chainId of Object.keys(groupedRewards)) {
    result[chainId] = [];

    const verifiedRewards = await getRewardVerified(chainId, groupedRewards[chainId]);
    for (let i = 0; i < groupedRewards[chainId].length; i++) {
      const isVerified = verifiedRewards[i];
      const rewardId = groupedRewards[chainId][i];

      await loyaltyRewardModel.updateById(rewardId, { verified: isVerified });

      result[chainId].push({
        rewardId,
        isVerified,
      });
    }
  }

  return result;
};
