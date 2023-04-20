import { getRepository, Repository } from 'typeorm';
import { QuestProjectProgressEntity } from '../../entity/v2/QuestProjectProgress.entity';

export class QuestProgramProgressModel {
  constructor(private readonly questProjectProgressEntity: Repository<QuestProjectProgressEntity>) {}
  getByInvestorId(investorId: number) {
    return this.questProjectProgressEntity.find({
      where: {
        investorId,
      },
    });
  }

  update(loyaltyProgresses: QuestProjectProgressEntity) {
    return this.questProjectProgressEntity.save(loyaltyProgresses);
  }

  async removeByInvestorId(investorId: number) {
    const progresses = await this.getByInvestorId(investorId);
    if (progresses.length > 0) await this.questProjectProgressEntity.remove(progresses);
  }
}

export const questProjectProgressModel = new QuestProgramProgressModel(getRepository(QuestProjectProgressEntity));
