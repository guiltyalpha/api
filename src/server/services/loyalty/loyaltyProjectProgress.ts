import { LoyaltyTask, QuestProgress, TaskProgress } from '../../../db/entity';
import { LoyaltyTaskType } from '../../types/interfaces/loyalty';
import { taskProgressModel } from '../../../db/models';

export const getCompletedTaskFromQuestProgress = async (
  loyaltyTask: LoyaltyTask,
  questProgressByInvestor: QuestProgress | TaskProgress | undefined,
) => {
  if (!questProgressByInvestor) return undefined;

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.MentionTwitter:
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return taskProgressModel.getOneByConditionsWithRelations({
        investorId: questProgressByInvestor.investorId,
        loyaltyTaskId: loyaltyTask.id,
      });
    case LoyaltyTaskType.Token:
    case LoyaltyTaskType.NFT:
    case LoyaltyTaskType.BlockchainUser:
    case LoyaltyTaskType.ValueHolder:
    case LoyaltyTaskType.NativeHolder:
      return (questProgressByInvestor as QuestProgress).questCompletedOnChainTasks?.find(
        (aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id,
      );
    case LoyaltyTaskType.Daily:
      return (questProgressByInvestor as TaskProgress).json;

    default:
      return (questProgressByInvestor as QuestProgress).questCompletedTasks?.find(
        (aQuest) => aQuest.loyaltyTaskId === loyaltyTask.id,
      );
  }
};
