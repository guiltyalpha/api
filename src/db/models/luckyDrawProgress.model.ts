import { LuckyDrawProgress } from '../entity';
import { getRepository, Repository } from 'typeorm';

export class LuckyDrawProgressModel {
  async add(loyaltyProjectId: number, investorId: number) {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    const luckyDrawProgress = await this.getByInvestorIdAndLoyaltyProjectId(investorId, loyaltyProjectId);
    if (luckyDrawProgress) {
      return luckyDrawProgress;
    }
    return repository.save({
      investorId,
      loyaltyProjectId,
    });
  }

  async getCountOfLuckyDrawProgressByLoyaltyProjectId(loyaltyProjectId: number) {
    return await getRepository(LuckyDrawProgress).find({
      loyaltyProjectId,
    });
  }

  getByInvestorIdAndLoyaltyProjectId(investorId: number, loyaltyProjectId: number) {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    return repository.findOne({
      investorId,
      loyaltyProjectId,
    });
  }

  getInvestorsIdsByLoyaltyProjectId(loyaltyProjectId: number): Promise<number[]> {
    const repository: Repository<LuckyDrawProgress> = getRepository(LuckyDrawProgress);
    return repository
      .find({
        loyaltyProjectId,
      })
      .then((luckyDrawProgresses) => luckyDrawProgresses.map((luckyDrawProgress) => luckyDrawProgress.investorId));
  }

  async getByParams(criteria: Partial<LuckyDrawProgress>) {
    return await getRepository(LuckyDrawProgress).find({
      where: criteria,
    });
  }

  async getLuckDrawWinners(loyaltyProjectId: number) {
    return getRepository(LuckyDrawProgress).find({
      where: {
        loyaltyProjectId,
      },
      join: {
        alias: 'luckyDrawProgress',
        leftJoinAndSelect: {
          investor: 'luckyDrawProgress.investor',
        },
      },
    });
  }
}

export const luckyDrawProgressModel = new LuckyDrawProgressModel();
