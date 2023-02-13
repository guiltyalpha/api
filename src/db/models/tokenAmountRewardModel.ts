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

  insert(tokenAmountReward) {
    return getRepository(TokenAmountReward).insert(tokenAmountReward);
  }

  delete(id) {
    return getRepository(TokenAmountReward).delete({ id });
  }
}

export const tokenAmountModel = new TokenAmountRewardModel();
