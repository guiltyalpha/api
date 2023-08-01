import { LoyaltyProject } from '../../db/entity';
import { LoyaltyProjectBody, QuestType } from '../../db/types/interfaces/loyalty';

export const getRewardByProject = (project: LoyaltyProject) => {
  if (project.projectType === QuestType.LuckyDraw) {
    return project.body.luckyDrawRewards;
  } else if (project.projectType === QuestType.Guaranteed) {
    return project.body.guaranteedRewards;
  } else {
    return project.body.scoreboardRewards;
  }
};

export const getRewardByProjectType = (projectType: QuestType, body: LoyaltyProjectBody) => {
  if (projectType === QuestType.Scoreboard) return body.scoreboardRewards;
  if (projectType === QuestType.Guaranteed) return body.guaranteedRewards;
  if (projectType === QuestType.LuckyDraw) return body.luckyDrawRewards;
  return body.scoreboardRewards;
};
export const getRewardKeyFromOfRewardBody = (loyaltyProject: LoyaltyProject) => {
  if (loyaltyProject.projectType === QuestType.LuckyDraw) {
    return 'luckyDrawRewards';
  } else if (loyaltyProject.projectType === QuestType.Guaranteed) {
    return 'guaranteedRewards';
  } else {
    return 'scoreboardRewards';
  }
};
