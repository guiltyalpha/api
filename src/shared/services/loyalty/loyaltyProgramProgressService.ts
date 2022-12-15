import { getRepository } from 'typeorm';
import { LoyaltyProjectProgress } from '../../../db/entity';

class LoyaltyProjectProgressService {
  getByInvestorId(investorId: number) {
    return getRepository(LoyaltyProjectProgress).find({
      where: {
        investorId,
      },
    });
  }

  updateMany(loyaltyProgresses: LoyaltyProjectProgress[]) {
    return getRepository(LoyaltyProjectProgress).save(loyaltyProgresses);
  }
}

export const loyaltyProjectProgressService = new LoyaltyProjectProgressService();
