import { getRepository } from 'typeorm';
import { QuestProgress } from '../entity';

interface CreateQuestProgress {
  investorId: number;
  loyaltyProjectId: number;
}

class QuestProgressModel {
  getByInvestorIdAndProjectId(investorId: number, loyaltyProjectId: number) {
    return getRepository(QuestProgress).findOne({
      where: {
        investorId,
        loyaltyProjectId,
      },
    });
  }

  create(createQuestProgress: CreateQuestProgress) {
    const questProgress = getRepository(QuestProgress).create(createQuestProgress);
    return getRepository(QuestProgress).save(questProgress);
  }

  update(questProgress: QuestProgress) {
    return getRepository(QuestProgress).save(questProgress);
  }
}

export const questProgressModel = new QuestProgressModel();
