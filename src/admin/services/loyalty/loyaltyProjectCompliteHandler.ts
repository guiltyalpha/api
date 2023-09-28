import { loyaltyProjectModel, taskProgressModel } from '../../../db/models';
import { QuestType } from '../../../db/types/interfaces/loyalty';
import { AdminNotificationsService } from '../notifications.service';
import { addExperience } from '../../../server/services/experience';

export const handleCompletedLoyaltyProjects = async () => {
  await makeCompleted();
};

const makeCompleted = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getCompleted();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      if (loyaltyProject.projectType !== QuestType.LuckyDraw) {
        // loyaltyProject.completed = true;
        // await loyaltyProjectModel.update(loyaltyProject);
        const investors = await taskProgressModel.findUniqueInvestorsIDsByLoyaltyProjectId(loyaltyProject.id);
        if (loyaltyProject.projectType === QuestType.Scoreboard)
          await AdminNotificationsService.notifyScoreboardWinners(loyaltyProject, investors);
        else await AdminNotificationsService.notifyGuaranteedWinners(loyaltyProject, investors);
        await Promise.all(
          investors.map(
            async (investorId) =>
              await addExperience(investorId, {
                experienceType:
                  loyaltyProject.projectType === QuestType.Scoreboard
                    ? 'completeScoreboardQuest'
                    : 'completeGuaranteedQuest',
              }),
          ),
        );
      }
    }
  }
};

setTimeout(() => {
  makeCompleted();
}, 7000);
