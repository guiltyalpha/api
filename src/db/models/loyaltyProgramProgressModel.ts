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

  async removeByInvestorId(investorId: number) {
    const progresses = await this.getByInvestorId(investorId);
    if (progresses.length > 0) await getRepository(LoyaltyProjectProgress).remove(progresses);
  }
}

export const loyaltyProjectProgressModel = new LoyaltyProjectProgressModel();
