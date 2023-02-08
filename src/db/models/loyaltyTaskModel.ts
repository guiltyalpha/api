import { getRepository } from 'typeorm';

import { LoyaltyTask } from '../../db/entity';

class LoyaltyTaskModel {
  getByLoyaltyTaskId(loyaltyTaskId: number) {
    return getRepository(LoyaltyTask).findOne({
      where: { id: loyaltyTaskId },
    });
  }
}

export const loyaltyTaskModel = new LoyaltyTaskModel();
