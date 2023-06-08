import { LoyaltyProject } from '../../db/entity';
import { ProjectType } from '../../db/types/interfaces/loyalty';

export const getRewardByProject = (project: LoyaltyProject) =>
  project.projectType === ProjectType.LuckyDraw ? project.body.luckyDrawRewards : project.body.scoreboardRewards;


export const getRewardKeyFromOfRewardBody = (loyaltyProject: LoyaltyProject) =>
  loyaltyProject.projectType === ProjectType.LuckyDraw ? 'luckyDrawRewards' : 'scoreboardRewards';
