import { getRepository } from 'typeorm';
import { LoyaltyProjectProgress } from '../../db/entity';

class LoyaltyProjectProgressModel {
  getByInvestorId(investorId: number) {
    return getRepository(LoyaltyProjectProgress).find({
      where: {
        investorId,
      },
    });
  }

  update(loyaltyProgresses: LoyaltyProjectProgress) {
    return getRepository(LoyaltyProjectProgress).save(loyaltyProgresses);
  }
}

export const loyaltyProjectProgressModel = new LoyaltyProjectProgressModel();
