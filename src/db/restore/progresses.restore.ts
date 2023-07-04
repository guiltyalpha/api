import { getRepository } from 'typeorm';
import { QuestProgress, TaskProgress } from '../entity';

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

        const taskProgresses = await getRepository(TaskProgress)
          .createQueryBuilder('taskProgresses')
          .leftJoinAndSelect('taskProgresses.loyaltyTask', 'loyaltyTask')
          .where('taskProgresses.investorId = :investorId', { investorId })
          .andWhere('taskProgresses.loyaltyProjectId = :loyaltyProjectId', { loyaltyProjectId })
          .getMany();
        console.log(`found ${taskProgresses.length} taskProgresses for investor ${investorId}`);

        questProgress.earnedPoints = 0;
        console.log(`set questProgress.earnedPoints to ${questProgress.earnedPoints}`);

        for (const taskProgress of taskProgresses) {
          const subTasks = taskProgress.loyaltyTask.body['subTasks'];
          const completedSubTasks = taskProgress.json as [];
          const cleanCompletedSubTasks: any[] = [];
          for (const completedSubTask of completedSubTasks) {
            const found = cleanCompletedSubTasks.find((element) => element['id'] == completedSubTask['id']);
            if (!found) {
              cleanCompletedSubTasks.push(completedSubTask);
            }
          }
          taskProgress.json = cleanCompletedSubTasks;
          taskProgress.earnedPoints = 0;
          for (const completedSubTask of cleanCompletedSubTasks) {
            const found = subTasks.find((element) => element['id'] == completedSubTask['id']);
            if (found) {
              questProgress.earnedPoints += found['points'];
              console.log(`added ${found['points']} points for the completedSubTask ${completedSubTask['id']}`);
            } else {
              console.log(`failed on search ${completedSubTask['id']} in loyaltyTask ${taskProgress.loyaltyTask.id}`);
            }
          }

//             const subTasks = taskProgress.loyaltyTask.body['subTasks'];
//             const completedSubTasks = taskProgress.json;
//
//             let cleanCompletedSubTasks: any[] = [];
//             for (const completedSubTask of completedSubTasks) {
//               const found = cleanCompletedSubTasks.find(element => element['id'] == completedSubTask['id']);
//               if (!found) {
//                 cleanCompletedSubTasks.push(completedSubTask);
//               }
//             }
//             taskProgress.json = cleanCompletedSubTasks;
//
//             taskProgress.earnedPoints = 0;
//             taskProgress.earnedAdditionalPoints = 0;
//
//             for (const completedSubTask of cleanCompletedSubTasks) {
//               const found = subTasks.find((element) => element['id'] == completedSubTask['id']);
//               if (found) {
//                 questProgress.earnedPoints += found['points'];
//                 taskProgress.earnedAdditionalPoints += found['points'];
//                 console.log(`added ${found['points']} points for the completedSubTask ${completedSubTask['id']}`);
//               } else {
//                 console.log(`failed on search ${completedSubTask['id']} in loyaltyTask ${taskProgress.loyaltyTask.id}`);
//               }
//
//               await taskProgressRepository.save(taskProgress);
//             }
          } else {
            questProgress.earnedPoints += taskProgress.earnedPoints;
            questProgress.earnedPoints += taskProgress.earnedAdditionalPoints;
          }

          console.log(`new taskProgress.earnedPoints equals ${taskProgress.earnedPoints}`);
          console.log(`new taskProgress.earnedAdditionalPoints equals ${taskProgress.earnedAdditionalPoints}`);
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
