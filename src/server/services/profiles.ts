import { In, createQueryBuilder, getRepository } from 'typeorm';
import { loyaltyProjectModel } from '../../db/models';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { loyaltyTaskModel } from '../../db/models/loyaltyTaskModel';
import { QuestType, Rewards } from '../../db/types/interfaces/loyalty';
import { loyaltyProject } from '../routes/loyalty/loyaltyProjects';
import { LoyaltyProject, LoyaltyTask, TaskProgress } from '../../db/entity';

export const getRewardsByInvestor = async (): Promise<any> => {
  const guaranteedWinnerProjects = await getRepository(TaskProgress)
    .createQueryBuilder('taskProgress')
    .select(['taskProgress.loyaltyProject.id', 'SUM(taskProgress.earnedPoints) AS totalearnedpoints'])
    .leftJoin('taskProgress.loyaltyProject', 'loyaltyProject')
    .andWhere('loyaltyProject.projectType = :projectType', { projectType: 'guaranteed' })
    .groupBy('taskProgress.loyaltyProject.id')
    .getRawMany();
  // .createQueryBuilder('taskProgress')
  // .select([
  //   'taskProgress.loyaltyProject.id',
  //   // 'taskProgress.loyaltyProject.projectType as projectType',
  //   'SUM(taskProgress.earnedPoints) AS totalearnedpoints',
  // ])
  // .leftJoin('taskProgress.loyaltyProject', 'loyaltyProject')
  // .andWhere('taskProgress.loyaltyProject.projectType = :projectType', { projectType: 'guaranteed' })
  // // .where('taskProgress.loyaltyProject.projectType = :projectType', { projectType: 'guaranteed' })
  // .groupBy('taskProgress.loyaltyProject.id')
  // .getRawMany();

  console.log(guaranteedWinnerProjects);
};
