import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectBody, QuestType } from '../../db/types/interfaces/loyalty';

export const getRewardByProject = (project: LoyaltyProject) =>
  project.projectType === QuestType.LuckyDraw ? project.body.luckyDrawRewards : project.body.scoreboardRewards;

export const getRewardByProjectType = (projectType: QuestType, body: LoyaltyProjectBody) =>
  projectType === QuestType.LuckyDraw ? body.luckyDrawRewards : body.scoreboardRewards;

export const getRewardKeyFromOfRewardBody = (loyaltyProject: LoyaltyProject) =>
  loyaltyProject.projectType === QuestType.LuckyDraw ? 'luckyDrawRewards' : 'scoreboardRewards';
