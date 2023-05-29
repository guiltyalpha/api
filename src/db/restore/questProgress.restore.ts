import { QuestProgress } from '../entity';
import { getRepository } from 'typeorm';

export const questProgressRestore = async () => {
  const questProgressRepository = getRepository(QuestProgress);
  const questProgresses = await getRepository(QuestProgress)
    .createQueryBuilder('questProgress')
    .leftJoinAndSelect('questProgress.loyaltyProject', 'loyaltyProject')
    .leftJoinAndSelect('questProgress.investor', 'investor')
    .leftJoinAndSelect('questProgress.suggestions', 'suggestions')
    .leftJoinAndSelect('suggestions.loyaltyTask', 'suggestionsLoyaltyTask')
    .leftJoinAndSelect('questProgress.questCompletedTasks', 'questCompletedTasks')
    .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'questCompletedFulfilledTasks')
    .leftJoinAndSelect('questCompletedFulfilledTasks.loyaltyTask', 'fulfilledTasksLoyaltyTask')
    .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'questCompletedTwitterUnlimitedTasks')
    .leftJoinAndSelect('questCompletedTwitterUnlimitedTasks.loyaltyTask', 'twitterUnlimitedTasksLoyaltyTask')
    .leftJoinAndSelect('questProgress.questCompletedOnChainTasks', 'questCompletedOnChainTasks')
    .leftJoinAndSelect('questCompletedOnChainTasks.loyaltyTask', 'onChainTasksLoyaltyTask')
    .getMany();

  const onlyWithZeroValue = questProgresses.filter((questProgress) => !questProgress.earnedPoints);
  await Promise.all(
    onlyWithZeroValue.map(async (questProgress) => {
      try {
        questProgress.earnedPoints = 0;
        questProgress.questCompletedTasks?.forEach((questCompletedTask) => {
          questProgress.earnedPoints = questCompletedTask.loyaltyTask.points;
        });
        questProgress.suggestions?.forEach((suggestion) => {
          questProgress.earnedPoints = suggestion.loyaltyTask.points;
        });

        questProgress.questCompletedFulfilledTasks?.forEach((questCompletedFulfilledTask) => {
          questProgress.earnedPoints = questCompletedFulfilledTask.loyaltyTask.points;
        });

        questProgress.questCompletedTwitterUnlimitedTasks?.forEach((questCompletedTwitterUnlimitedTask) => {
          questProgress.earnedPoints = questCompletedTwitterUnlimitedTask.loyaltyTask.points;
        });

        questProgress.questCompletedOnChainTasks?.forEach((questCompletedOnChainTask) => {
          questProgress.earnedPoints = questCompletedOnChainTask.loyaltyTask.points;
        });

        await questProgressRepository.save(questProgress);
      } catch (e) {
        console.log('Error in QuestProgress restore: ', e);
      }
    }),
  );
};
