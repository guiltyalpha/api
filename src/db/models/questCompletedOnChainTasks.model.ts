import { getRepository, Repository } from 'typeorm';
import { QuestCompletedOnChainTasks } from '../entity';
import { loyaltyTaskModel, LoyaltyTaskModel } from './loyaltyTaskModel';
import { investorModel, InvestorModel } from './investorModel';
import { questProgressModel, QuestProgressModel } from './questProgressModel';

interface CreateQuestCompletedOnChainTasksData {
  loyaltyTaskId: number;
  questProgressId: number;
  wallet: string;
  amount: number;
  completedAt?: Date;
  investorId: number;
}

export class QuestCompletedOnChainTasksModel {
  constructor(
    private readonly loyaltyTaskModel: LoyaltyTaskModel,
    private readonly investorModel: InvestorModel,
    private readonly questProgressModel: QuestProgressModel,
  ) {}

  create(data: CreateQuestCompletedOnChainTasksData) {
    const task = getRepository(QuestCompletedOnChainTasks).create({
      ...data,
      completedAt: data.completedAt || new Date(),
    });
    return getRepository(QuestCompletedOnChainTasks).save(task);
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(QuestCompletedOnChainTasks).findOne({
      where: {
        questProgressId,
        loyaltyTaskId,
      },
      withDeleted: false,
    });
  }

  async removeProgress(wallet) {
    const model = this.getModel();
    const completedTasks = await model.find({
      where: {
        wallet,
      },
      join: {
        alias: 'c',
        leftJoinAndSelect: {
          questProgress: 'c.questProgress',
          loyaltyTask: 'c.loyaltyTask',
        },
      },
      withDeleted: false,
    });

    await Promise.all(
      completedTasks.map(async (completedTask) => {
        const task = await this.loyaltyTaskModel.getByLoyaltyTaskId(completedTask.loyaltyTaskId);
        completedTask.deletedAt = new Date();
        await model.softDelete(completedTask.id);
        if (task?.points) {
          completedTask.questProgress.earnedPoints -= task?.points as number;
          await this.questProgressModel.updateEarnedPoints(
            completedTask.questProgressId,
            completedTask.questProgress.earnedPoints,
          );
        }
      }),
    );
    return completedTasks;
  }

  private getModel(): Repository<QuestCompletedOnChainTasks> {
    return getRepository(QuestCompletedOnChainTasks);
  }
}

export const questCompletedOnChainTasksModel = new QuestCompletedOnChainTasksModel(
  loyaltyTaskModel,
  investorModel,
  questProgressModel,
);
