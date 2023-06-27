import { getRepository } from 'typeorm';
import {
  QuestProgress,
  QuestCompletedTasks,
  QuestCompletedOnChainTasks,
  QuestCompletedFulfilledTasks,
  QuestCompletedTwitterUnlimitedTasks,
  TaskProgress,
} from '../entity';

export class ProgressesRestore {
  async restoreQuestProgress(loyaltyProjectId: number) {
    const questProgressRepository = getRepository(QuestProgress);
    const taskProgressRepository = getRepository(TaskProgress);
    const questProgresses = await getRepository(QuestProgress)
      .createQueryBuilder('questProgress')
      .where('questProgress.loyaltyProjectId = :loyaltyProjectId', { loyaltyProjectId })
      .getMany();
    try {
      for (const questProgress of questProgresses) {
        const questProgressId = questProgress.id;
        const loyaltyProjectId = questProgress.loyaltyProjectId;
        const investorId = questProgress.investorId;
        console.log(`found questProgress ${questProgressId} for investor ${questProgress.investorId}`);

        const completedTasks = await getRepository(QuestCompletedTasks)
          .createQueryBuilder('questCompletedTasks')
          .leftJoinAndSelect('questCompletedTasks.loyaltyTask', 'loyaltyTask')
          .where('questCompletedTasks.questProgressId = :questProgressId', { questProgressId })
          .getMany();
        console.log(`found ${completedTasks.length} completedTasks for questProgress ${questProgressId}`);

        const completedOnChainTasks = await getRepository(QuestCompletedOnChainTasks)
          .createQueryBuilder('questCompletedOnChainTasks')
          .leftJoinAndSelect('questCompletedOnChainTasks.loyaltyTask', 'loyaltyTask')
          .where('questCompletedOnChainTasks.questProgressId = :questProgressId', { questProgressId })
          .getMany();
        console.log(`found ${completedOnChainTasks.length} completedOnChainTasks for questProgress ${questProgressId}`);

        const completedFulfilledTasks = await getRepository(QuestCompletedFulfilledTasks)
          .createQueryBuilder('questCompletedFulfilledTasks')
          .leftJoinAndSelect('questCompletedFulfilledTasks.loyaltyTask', 'loyaltyTask')
          .where('questCompletedFulfilledTasks.questProgressId = :questProgressId', { questProgressId })
          .getMany();
        console.log(
          `found ${completedFulfilledTasks.length} completedFulfilledTasks for questProgress ${questProgressId}`,
        );

        const completedTwitterUnlimitedTasks = await getRepository(QuestCompletedTwitterUnlimitedTasks)
          .createQueryBuilder('questCompletedTwitterUnlimitedTasks')
          .leftJoinAndSelect('questCompletedTwitterUnlimitedTasks.loyaltyTask', 'loyaltyTask')
          .where('questCompletedTwitterUnlimitedTasks.questProgressId = :questProgressId', { questProgressId })
          .getMany();
        console.log(
          `found ${completedTwitterUnlimitedTasks.length} completedTwitterUnlimitedTasks for questProgress ${questProgressId}`,
        );

        const taskProgresses = await getRepository(TaskProgress)
          .createQueryBuilder('taskProgresses')
          .leftJoinAndSelect('taskProgresses.loyaltyTask', 'loyaltyTask')
          .where('taskProgresses.investorId = :investorId', { investorId })
          .andWhere('taskProgresses.loyaltyProjectId = :loyaltyProjectId', { loyaltyProjectId })
          .getMany();
        console.log(`found ${taskProgresses.length} taskProgresses for investor ${investorId}`);

        questProgress.earnedPoints = 0;
        console.log(`set questProgress.earnedPoints to ${questProgress.earnedPoints}`);

        for (const task of completedTasks) {
          questProgress.earnedPoints += task.loyaltyTask.points;
          console.log(`added ${task.loyaltyTask.points} points for the task ${task.id}`);
        }

        for (const onChainTask of completedOnChainTasks) {
          questProgress.earnedPoints += onChainTask.loyaltyTask.points;
          console.log(`added ${onChainTask.loyaltyTask.points} points for the onChainTask ${onChainTask.id}`);
        }

        for (const fulfilledTask of completedFulfilledTasks) {
          questProgress.earnedPoints += fulfilledTask.loyaltyTask.points;
          console.log(`added ${fulfilledTask.loyaltyTask.points} points for the fulfilledTask ${fulfilledTask.id}`);
        }

        for (const twitterUnlimitedTask of completedTwitterUnlimitedTasks) {
          // questProgress.earnedPoints += twitterUnlimitedTask.unlimitedEarnedPoints || 0;
          questProgress.earnedPoints += twitterUnlimitedTask.loyaltyTask.points;
          console.log(
            `added ${twitterUnlimitedTask.loyaltyTask.points} points for the twitterUnlimitedTask ${twitterUnlimitedTask.id}`,
          );
        }

        for (const taskProgress of taskProgresses) {
          const subTasks = taskProgress.loyaltyTask.body['subTasks'];
          const completedSubTasks = taskProgress.json;
          let cleanCompletedSubTasks: any[] = [];
          for (const completedSubTask of completedSubTasks) {
            const found = cleanCompletedSubTasks.find((element) => element['id'] == completedSubTask['id']);
            if (!found) {
              cleanCompletedSubTasks.push(completedSubTask);
            }
          }
          taskProgress.json = cleanCompletedSubTasks;
          taskProgress.earnedPoints = 0;
          taskProgress.earnedAdditionalPoints = 0;
          for (const completedSubTask of cleanCompletedSubTasks) {
            const found = subTasks.find((element) => element['id'] == completedSubTask['id']);
            if (found) {
              questProgress.earnedPoints += found['points'];
              taskProgress.earnedAdditionalPoints += found['points'];
              console.log(`added ${found['points']} points for the completedSubTask ${completedSubTask['id']}`);
            } else {
              console.log(`failed on search ${completedSubTask['id']} in loyaltyTask ${taskProgress.loyaltyTask.id}`);
            }

            taskProgress.json = cleanCompletedSubTasks;

            for (const completedSubTask of cleanCompletedSubTasks) {
              const found = subTasks.find((element) => element['id'] == completedSubTask['id']);
              if (found) {
                questProgress.earnedPoints += found['points'];
                taskProgress.earnedAdditionalPoints += found['points'];
                console.log(`added ${found['points']} points for the completedSubTask ${completedSubTask['id']}`);
              } else {
                console.log(`failed on search ${completedSubTask['id']} in loyaltyTask ${taskProgress.loyaltyTask.id}`);
              }
            }
          } else {
            taskProgress.earnedPoints = taskProgress.loyaltyTask.points;
            questProgress.earnedPoints += taskProgress.earnedPoints;
          }
          console.log(`new  taskProgress.earnedAdditionalPoints equals ${taskProgress.earnedAdditionalPoints}`);

          await taskProgressRepository.save(taskProgress);
        }

        console.log(`new questProgress.earnedPoints equals ${questProgress.earnedPoints}`);

        await questProgressRepository.save(questProgress);
      }
    } catch (e) {
      console.log(e);
    }
  }
}

export const progressesRestore = new ProgressesRestore();
