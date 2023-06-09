import { LoyaltyProject } from '../../db/entity';
import { QuestType } from '../../db/types/interfaces/loyalty';

export const getRewardByProject = (project: LoyaltyProject) =>
  project.projectType === QuestType.LuckyDraw ? project.body.luckyDrawRewards : project.body.scoreboardRewards;


export const getRewardKeyFromOfRewardBody = (loyaltyProject: LoyaltyProject) =>
  loyaltyProject.projectType === QuestType.LuckyDraw ? 'luckyDrawRewards' : 'scoreboardRewards';
