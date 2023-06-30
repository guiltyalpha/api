import { Raw } from 'typeorm';
import { LoyaltyTask } from '../../../../../db/entity';
import { taskProgressModel } from '../../../../../db/models';
import { questProgressModel } from '../../../../../db/models/questProgressModel';
import { LoyaltyTaskType, PartnerTask } from '../../../../types/interfaces/loyalty';
import { PartnerLoyaltyTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isPartnerLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;

  const result = await isCompletedPartnerTasks(investorId, loyaltyTaskBody.partnerTask);
  return result;
};

const isCompletedPartnerTasks = async (investorId: number, partnerTask: PartnerTask) => {
  const questProgress = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investorId,
    partnerTask.projectId,
    ['questCompletedTasks'],
  );

  if (!questProgress) return 0 >= partnerTask.tasksCount;

  const fulfilledCompletedTasks = await taskProgressModel.getCount(
    {
      investorId: questProgress.investorId,
      loyaltyProjectId: questProgress.loyaltyProjectId,
      loyaltyTask: {
        type: LoyaltyTaskType.Fulfilled,
      },
    },
    ['loyaltyTask'],
  );

  const questCompletedTwitterUnlimitedTasks = await taskProgressModel.getCount(
    {
      investorId: questProgress.investorId,
      loyaltyProjectId: questProgress.loyaltyProjectId,
      loyaltyTask: {
        type: Raw(taskProgressModel.getTwitterUnlimitedTasksQuery),
      },
    },
    ['loyaltyTask'],
  );

  const countOfCompletedTasks =
    (questProgress?.questCompletedTasks?.length || 0) + fulfilledCompletedTasks + questCompletedTwitterUnlimitedTasks;

  return countOfCompletedTasks >= partnerTask.tasksCount;
};
