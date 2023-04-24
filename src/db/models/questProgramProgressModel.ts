import { getRepository, Repository } from 'typeorm';
import { QuestProjectProgress } from '../../db/entity';

export class QuestProgramProgressModel {
  private readonly questProjectProgressEntity: Repository<QuestProjectProgress>;
  constructor() {
    this.questProjectProgressEntity = getRepository(QuestProjectProgress);
  }
  getByInvestorId(investorId: number) {
    return this.questProjectProgressEntity.find({
      where: {
        investorId,
      },
    });
  }

  update(loyaltyProgresses: QuestProjectProgress) {
    return this.questProjectProgressEntity.save(loyaltyProgresses);
  }

  async removeByInvestorId(investorId: number) {
    const progresses = await this.getByInvestorId(investorId);
    if (progresses.length > 0) await this.questProjectProgressEntity.remove(progresses);
  }
}

export const questProgramProgressModel = new QuestProgramProgressModel();
