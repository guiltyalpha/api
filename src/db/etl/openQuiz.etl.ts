import { QuestCompletedFulfilledTasks, TaskProgress } from '../entity';
import { getRepository, Repository } from 'typeorm';
import { logger } from '../helpers/logger';
import { LogErrors } from '../helpers';
import { TaskProgressType } from '../types/interfaces/taskProgress';
import { OpenQuizProgressBody, OpenQuizTypesStatus } from '../types/interfaces/taskProgress/openQuizProgressBody';

const log = logger(__filename);

export class OpenQuizEtl {
  @LogErrors(log)
  static async migrateItems() {
    const repository: Repository<QuestCompletedFulfilledTasks> = getRepository(QuestCompletedFulfilledTasks);
    return (
      await repository.find({
        relations: ['questProgress', 'loyaltyTask'],
      })
    ).map(this.migrateItem);
  }

  @LogErrors(log)
  static async migrateById(id: number) {
    const repository: Repository<QuestCompletedFulfilledTasks> = getRepository(QuestCompletedFulfilledTasks);
    const task = await repository.findOne({
      relations: ['questProgress', 'loyaltyTask'],
      where: {
        id,
      },
    });
    return this.migrateItem(task as QuestCompletedFulfilledTasks);
  }

  @LogErrors(log)
  static async migrateItem(task: QuestCompletedFulfilledTasks) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);
    const taskProgress = await repository.findOne({
      where: {
        investorId: task.questProgress.investorId,
        loyaltyTaskId: task.loyaltyTaskId,
      },
    });
    if (!taskProgress) {
      return repository.save({
        investorId: task.questProgress.investorId,
        loyaltyTaskId: task.loyaltyTaskId,
        loyaltyProjectId: task.loyaltyTask.loyaltyProjectId,
        json: [
          {
            id: 0,
            answer: task.answer,
            completedAt: task.completedAt,
            questProgressId: task.questProgressId,
            loyaltyTaskId: task.loyaltyTaskId,
            status: OpenQuizTypesStatus.COMPLETED,
          },
        ] as OpenQuizProgressBody[],
        earnedAdditionalPoints: task.loyaltyTask.points,
        type: TaskProgressType.OPEN_QUIZ,
        completedAt: task.completedAt,
      });
    }
    (taskProgress.json as OpenQuizProgressBody[]).push({
      id: (taskProgress.json as OpenQuizProgressBody[]).length,
      answer: task.answer,
      completedAt: task.completedAt,
      questProgressId: task.questProgressId,
      loyaltyTaskId: task.loyaltyTaskId,
      status: OpenQuizTypesStatus.COMPLETED,
    });
    taskProgress.earnedAdditionalPoints += task.loyaltyTask.points;
    return repository.save(taskProgress);
  }
}
