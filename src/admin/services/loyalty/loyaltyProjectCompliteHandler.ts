import { loyaltyProjectModel } from '../../../db/models';
import { QuestType } from '../../../db/types/interfaces/loyalty';
import { AdminNotificationsService } from '../notifications.service';

export const handleCompletedLoyaltyProjects = async () => {
  await makeCompleted();
};

const makeCompleted = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getCompleted();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      if (loyaltyProject.projectType !== QuestType.LuckyDraw) {
        loyaltyProject.completed = true;
        await loyaltyProjectModel.update(loyaltyProject);
        if (loyaltyProject.projectType === QuestType.Scoreboard)
          await AdminNotificationsService.notifyScoreboardWinners(loyaltyProject);
        else await AdminNotificationsService.notifyGuaranteedWinners(loyaltyProject);
      }
    }
  }
};
