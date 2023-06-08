import { LuckyDrawProgress } from '../entity';
import { getRepository, Repository } from 'typeorm';

export class LuckyDrawProgressModel {
  add(loyaltyProjectId: number, investorId: number) {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    const luckyDrawProgress = new LuckyDrawProgress();
    luckyDrawProgress.investorId = investorId;
    luckyDrawProgress.loyaltyProjectId = loyaltyProjectId;
    return repository.save(luckyDrawProgress);
  }

  getByInvestorIdAndLoyaltyProjectId(investorId: number, loyaltyProjectId: number) {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    return repository.findOne({
      investorId,
      loyaltyProjectId,
    });
  }

  async setIsClaimed(loyaltyProjectId: number, investorId: number) {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    const luckyDrawProgress = await repository.findOne({
      investorId,
      loyaltyProjectId,
    });
    if (luckyDrawProgress) {
      luckyDrawProgress.isClaimed = true;
      return await repository.save(luckyDrawProgress);
    }
    return null;
  }
}

export const luckyDrawProgressModel = new LuckyDrawProgressModel();
