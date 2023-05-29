import { getRepository } from 'typeorm';
import { QuestProgress, TaskProgress } from '../entity';
import { DailyTaskBody } from '../../shared/types/interfaces/loyalty/tasks';
import { taskProgressModel } from '../models';

export class ProgressesRestore {
  async restoreQuestProgress(loyaltyProjectId: number) {
    const questProgressRepository = getRepository(QuestProgress);
    const questProgresses = await getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .leftJoinAndSelect('questProgress.loyaltyProject', 'loyaltyProject')
      .leftJoinAndSelect('questProgress.investor', 'investor')
      .leftJoinAndSelect('questProgress.suggestions', 'suggestions')
      .leftJoinAndSelect('suggestions.loyaltyTask', 'suggestionsLoyaltyTask')
      .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
      .leftJoinAndSelect('questCompletedTasks.loyaltyTask', 'loyaltyTask')
      .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
      .leftJoinAndSelect('questCompletedFulfilledTasks.loyaltyTask', 'fulfilledTasksLoyaltyTask')
      .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
      .leftJoinAndSelect('questCompletedTwitterUnlimitedTasks.loyaltyTask', 'twitterUnlimitedTasksLoyaltyTask')
      .leftJoinAndSelect('questProgress.questCompletedOnChainTasks', 'questCompletedOnChainTasks')
      .leftJoinAndSelect('questCompletedOnChainTasks.loyaltyTask', 'onChainTasksLoyaltyTask')
      .where('questProgress.loyaltyProjectId = :loyaltyProjectId', { loyaltyProjectId })
      .getMany();

    await Promise.all(
      questProgresses.map(async (questProgress) => {
        try {
          questProgress.earnedPoints = 0;
          questProgress.questCompletedTasks?.forEach((questCompletedTask) => {
            questProgress.earnedPoints += +questCompletedTask.loyaltyTask.points;
          });
          questProgress.suggestions?.forEach((suggestion) => {
            questProgress.earnedPoints += +suggestion.loyaltyTask.points;
          });

          questProgress.questCompletedFulfilledTasks?.forEach((questCompletedFulfilledTask) => {
            questProgress.earnedPoints += +questCompletedFulfilledTask.loyaltyTask.points;
          });

          questProgress.questCompletedTwitterUnlimitedTasks?.forEach((questCompletedTwitterUnlimitedTask) => {
            questProgress.earnedPoints += +questCompletedTwitterUnlimitedTask.loyaltyTask.points;
          });

          questProgress.questCompletedOnChainTasks?.forEach((questCompletedOnChainTask) => {
            questProgress.earnedPoints += +questCompletedOnChainTask.loyaltyTask.points;
          });

          const taskProgress = await taskProgressModel.getByInvestor(questProgress.investor.id);

          if (taskProgress?.length) {
            taskProgress.forEach((task) => {
              questProgress.earnedPoints += task.earnedAdditionalPoints;
            });
          }

          await questProgressRepository.save(questProgress);
        } catch (e) {
          console.log('Error in QuestProgress restore: ', e);
        }
      }),
    );
  }

  async restoreTaskProgress(loyaltyProjectId) {
    const repository = getRepository(TaskProgress);
    const taskProgresses = await repository.find({ where: { loyaltyProjectId }, relations: ['loyaltyTask'] });
    taskProgresses.map(async (taskProgress) => {
      taskProgress.earnedAdditionalPoints = 0;
      taskProgress.json?.forEach((task) => {
        const subTask = (taskProgress.loyaltyTask.body as DailyTaskBody).subTasks.find(
          (subTask) => subTask.id === task.id,
        );

        if (subTask) {
          taskProgress.earnedAdditionalPoints += subTask.points;
        }
      });
      await repository.save(taskProgress);
    });
  }
}

export const progressesRestore = new ProgressesRestore();
