import { LoyaltyTask } from '../../../../../db/entity';
import { questProgressModel } from '../../../../../db/models/questProgressModel';
import { PartnerTask } from '../../../../../shared/types/interfaces/loyalty';
import { PartnerLoyaltyTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';

export const isPartnerLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;

  const result = await isCompletedPartnerTasks(investorId, loyaltyTaskBody.partnerTask);
  return result;
};

const isCompletedPartnerTasks = async (investorId: number, partnerTask: PartnerTask) => {
  const questProgress = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investorId,
    partnerTask.projectId,
    ['questCompletedTasks', 'questCompletedFulfilledTasks', 'questCompletedTwitterUnlimitedTasks', 'suggestions'],
  );

  const uniqueSuggestionTasks = [
    ...new Map((questProgress?.suggestions || []).map((item) => [item.loyaltyTaskId, item])).values(),
  ];

  const countOfCompletedTasks =
    (questProgress?.questCompletedTasks?.length || 0) +
    (questProgress?.questCompletedFulfilledTasks?.length || 0) +
    (questProgress?.questCompletedTwitterUnlimitedTasks?.length || 0) +
    uniqueSuggestionTasks.length;

  return countOfCompletedTasks >= partnerTask.tasksCount;
};
