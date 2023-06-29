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
  static async migrateItem(questCompletedTask: QuestCompletedFulfilledTasks) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);
    const taskProgress = await repository.findOne({
      where: {
        investorId: questCompletedTask.questProgress.investorId,
        loyaltyTaskId: questCompletedTask.loyaltyTaskId,
      },
    });
    if (!taskProgress) {
      return repository.save({
        investorId: questCompletedTask.questProgress.investorId,
        loyaltyTaskId: questCompletedTask.loyaltyTaskId,
        loyaltyProjectId: questCompletedTask.loyaltyTask.loyaltyProjectId,
        json: [
          {
            id: 0,
            answer: questCompletedTask.answer,
            completedAt: questCompletedTask.completedAt,
            questProgressId: questCompletedTask.questProgressId,
            loyaltyTaskId: questCompletedTask.loyaltyTaskId,
            status: OpenQuizTypesStatus.COMPLETED,
          },
        ] as OpenQuizProgressBody[],
        earnedAdditionalPoints: questCompletedTask.loyaltyTask.points,
        type: TaskProgressType.OPEN_QUIZ,
        completedAt: questCompletedTask.completedAt,
      });
    }

    const isAlreadyCompleted = (taskProgress.json as OpenQuizProgressBody[]).some(
      (taskProgress) => taskProgress.status === OpenQuizTypesStatus.COMPLETED,
    );

    if (isAlreadyCompleted) return taskProgress;

    (taskProgress.json as OpenQuizProgressBody[]).push({
      id: (taskProgress.json as OpenQuizProgressBody[]).length,
      answer: questCompletedTask.answer,
      completedAt: questCompletedTask.completedAt,
      questProgressId: questCompletedTask.questProgressId,
      loyaltyTaskId: questCompletedTask.loyaltyTaskId,
      status: OpenQuizTypesStatus.COMPLETED,
    });
    taskProgress.earnedAdditionalPoints += questCompletedTask.loyaltyTask.points;
    return repository.save(taskProgress);
  }
}
