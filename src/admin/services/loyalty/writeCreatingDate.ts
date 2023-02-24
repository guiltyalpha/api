import { questProgressModel } from '../../../db/models';
import { logger } from '../../../shared/logger';

const log = logger(__filename);

export const writeCreatingDate = async () => {
  log.info('start found correct creating date of questProgresses');
  const questProgresses = await questProgressModel.getWithRelations();
  log.info(`found questProgresses: ${questProgresses.length}`);
  for (const [index, questProgress] of questProgresses.entries()) {
    log.info(`handle ${index + 1}/${questProgresses.length}`);
    let createdDate = questProgress.createdDate;

    questProgress.questCompletedTasks?.forEach((questCompletedTask) => {
      if (questCompletedTask.completedAt < createdDate) createdDate = questCompletedTask.completedAt;
    });

    questProgress.questCompletedFulfilledTasks?.forEach((questCompletedTask) => {
      if (questCompletedTask.completedAt < createdDate) createdDate = questCompletedTask.completedAt;
    });

    questProgress.questCompletedTwitterUnlimitedTasks?.forEach((questCompletedTask) => {
      if (questCompletedTask.completedAt < createdDate) createdDate = questCompletedTask.completedAt;
    });

    if (createdDate !== questProgress.createdDate) {
      log.info(`update created date value`);
      questProgress.createdDate = createdDate;
      await questProgressModel.update(questProgress);
    }
  }
};
