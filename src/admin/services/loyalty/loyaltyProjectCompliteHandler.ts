import { loyaltyProjectModel, taskProgressModel } from '../../../db/models';
import { QuestStatus, QuestType } from '../../../db/types/interfaces/loyalty';
import { AdminNotificationsService } from '../notifications.service';
import { addExperience } from '../../../server/services/experience';

export const handleCompletedLoyaltyProjects = async () => {
  await makeCompleted();
};

const makeCompleted = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getNotCompleted();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      if (loyaltyProject.projectType !== QuestType.LuckyDraw) {
        loyaltyProject.questStatus = QuestStatus.Completed;
        await loyaltyProjectModel.update(loyaltyProject);
        const investors = await taskProgressModel.findUniqueInvestorsIDsByLoyaltyProjectId(loyaltyProject.id);
        if (loyaltyProject.projectType === QuestType.Scoreboard) {
          await AdminNotificationsService.notifyScoreboardWinners(loyaltyProject, investors);
          await Promise.all(
            investors.map(
              async (investorId) =>
                await addExperience(investorId, {
                  experienceType: 'winScoreboardQuest',
                }),
            ),
          );
        }
      }
    }
  }
};

setTimeout(() => {
  makeCompleted();
}, 7000);
