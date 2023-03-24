import { LoyaltyProject } from '../../../../db/entity';
import { rewardModel, tokenModel, tokenAmountModel } from '../../../../db/models';

import { WrongParameterError } from '../../../errors';
import { CreateOrReplaceRewardsDto } from '../../../types/dto/loyalty/LoyaltyProjectRewardDto';
import { questProjectModel, QuestProjectModel } from '../../../../db/models/v2/questProjectModel.model';

export class QuestRewardsService {
  constructor(private readonly questProjectModel: QuestProjectModel) {}

  async getLoyaltyProjectRewards(loyaltyProjectId) {
    const rules = await rewardModel.getAllByLoyaltyProjectId(loyaltyProjectId);
    return rules;
  }

  async createOrReplaceRewards(loyaltyProjectId, rewards) {
    this.validateRules(rewards);

    const loyaltyProject = await this.questProjectModel.getById(loyaltyProjectId);

    if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

    await rewardModel.deleteAllByLoyaltyProjectId(loyaltyProjectId);

    const createdRewards = await this.createRewards(rewards, loyaltyProjectId);
    return createdRewards;
  }

  validateRules(rewards) {
    rewards.forEach((reward) => {
      if (reward.startPlace > reward.endPlace)
        throw new WrongParameterError(
          `endPlace (${reward.endPlace}) cant be less then startPlace(${reward.startPlace})`,
        );
    }, 0);
  }

  async createRewards(rewards, loyaltyProjectId) {
    for (const reward of rewards) {
      const rewardData = {
        startPlace: reward.startPlace,
        endPlace: reward.endPlace,
        whitelisting: reward.whitelisting,
        loyaltyProjectId: loyaltyProjectId,
      };
      const createdReward = await rewardModel.create(rewardData);
      for (const token of reward.tokens) {
        const exToken = await tokenModel.getById(token.id);
        if (!exToken) {
          throw new WrongParameterError(`Token with token.id = ${token.id} doesn't exist `);
        }
        const tokenRewadData = {
          amount: token.amount,
          tokenId: exToken.id,
          rewardId: createdReward.id,
        };
        await tokenAmountModel.create(tokenRewadData);
      }
    }

    return rewardModel.getAllByLoyaltyProjectId(loyaltyProjectId);
  }
}

export const questRewards = new QuestRewardsService(questProjectModel);
