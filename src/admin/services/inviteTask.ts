import { Equal, In, Not, Raw } from 'typeorm';
import { loyaltyProjectModel, taskProgressModel } from '../../db/models';
import { InviteTaskBody } from '../../db/types/interfaces/loyalty/tasks';
import { LoyaltyTaskType } from '../../db/types/interfaces/loyalty';
import { loyaltyTaskModel } from '../../db/models/loyaltyTaskModel';

export const decrementInviteTaskPoints = async () => {
  const quests = await loyaltyProjectModel.getByConditionsWithRelations({
    endAt: Raw((alias) => `(${alias} > NOW() OR ${alias} IS NULL)`),
  });

  const currDate = new Date();
  // 10 minutes before quest ends
  const soonEndingQuests = quests.filter((quest) => {
    return (
      new Date(quest.endAt).getTime() > currDate.getTime() &&
      new Date(quest.endAt).getTime() < new Date(currDate.getTime() + 10 * 60 * 1000).getTime()
    );
  });

  console.log('soonEndingQuests', soonEndingQuests);

  for (const quest of soonEndingQuests) {
    // get all taskProgresses with type Invite
    const taskProgresses = await taskProgressModel.getByConditionsWithRelations(
      {
        loyaltyProjectId: quest.id,
        loyaltyTask: {
          type: In([LoyaltyTaskType.Invite]),
        },
      },
      ['loyaltyTask'],
    );

    for (const taskProgress of taskProgresses) {
      const invitedInvestorIds = (taskProgress.json as InviteTaskBody).invitedInvestorIds;

      for (const invitedInvestorId of invitedInvestorIds) {
        // get all task progresses not related to current quest, completed by invited investor
        const completedTasks = await taskProgressModel.getByConditionsWithRelations({
          investorId: invitedInvestorId,
          loyaltyProjectId: Not(Equal(quest.id)),
        });

        if (completedTasks.length < 10) {
          const earnedPoints = await taskProgressModel.getEarnedPoints(quest.id, invitedInvestorId);
          const loyaltyTask = await loyaltyTaskModel.getById(taskProgress.loyaltyTask.id);
          taskProgress.earnedPoints -= (earnedPoints / 100) * (loyaltyTask.body as InviteTaskBody).scorePercentage;

          const json = taskProgress.json as InviteTaskBody;
          json.invitedInvestorIds = json.invitedInvestorIds.filter((investorId) => investorId !== invitedInvestorId);
          await taskProgressModel.save([taskProgress]);
        }
      }
    }
  }
};
