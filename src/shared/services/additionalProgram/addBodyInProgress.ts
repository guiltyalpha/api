import { getRepository } from 'typeorm';
import { LoyaltyProjectProgress } from '../../../db/entity';

export const addBodyInLoyaltyProgressWithOutBody = async () => {
  const progresses = await getRepository(LoyaltyProjectProgress).find();

  progresses.forEach(async (progress) => {
    progress.completedLoyaltyTasks.forEach((completedTask) => {
      if (!completedTask.body) {
        completedTask.body = {};
      }
    });

    await getRepository(LoyaltyProjectProgress).save(progress);
  });
};
