import { getRepository } from 'typeorm';
import { QuestProgress } from '../../db/entity';

export class QuestProgramProgressModel {
  getByInvestorId(investorId: number) {
    const questProjectProgressEntity = getRepository(QuestProgress);

    return questProjectProgressEntity.find({
      where: {
        investorId,
      },
    });
  }

  update(loyaltyProgresses: QuestProgress) {
    const questProjectProgressEntity = getRepository(QuestProgress);

    return questProjectProgressEntity.save(loyaltyProgresses);
  }

  async removeByInvestorId(investorId: number) {
    const questProjectProgressEntity = getRepository(QuestProgress);
    const progresses = await this.getByInvestorId(investorId);
    if (progresses.length > 0) await questProjectProgressEntity.remove(progresses);
  }
}

export const questProgramProgressModel = new QuestProgramProgressModel();
