import { getRepository } from 'typeorm';
import { TokenAmountReward } from '../../db/entity';

class TokenAmountRewardModel {
  getAllByRewardId(rewardId) {
    return getRepository(TokenAmountReward).find({ where: { rewardId } });
  }

  getById(id: number) {
    return getRepository(TokenAmountReward).findOne({
      id,
    });
  }

  create(tokenAmountReward) {
    return getRepository(TokenAmountReward).save(tokenAmountReward);
  }

  delete(id) {
    return getRepository(TokenAmountReward).delete({ id });
  }
}

export const tokenAmountModel = new TokenAmountRewardModel();
