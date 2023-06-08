import { LuckyDrawProgress } from '../entity';
import { getRepository, Repository } from 'typeorm';

export class LuckyDrawProgressModel {
  async add(loyaltyProjectId: number, investorId: number) {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    const luckyDrawProgress = await this.getByInvestorIdAndLoyaltyProjectId(investorId, loyaltyProjectId);
    if (luckyDrawProgress) {
      return luckyDrawProgress;
    }
    const luckyDrawProgressData = new LuckyDrawProgress();
    luckyDrawProgressData.investorId = investorId;
    luckyDrawProgressData.loyaltyProjectId = loyaltyProjectId;

    return repository.save(luckyDrawProgressData);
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

  async setIsWinner(loyaltyProjectId: number, investorId: number) {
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
