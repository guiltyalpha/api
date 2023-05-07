import { pullMessage } from '../../../db/helpers/rabbitmq';
import { questProgressModel } from '../../../db/models';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';

export const handleMessageFromTwitterService = async () => {
  const message = await pullMessage();

  const questCompletedTwitterUnlimitedTask = await questCompletedTwitterUnlimitedTasksModel.patch(
    message.tweetId,
    message.loyaltyTaskId,
    message.investorId,
    {
      unlimitedEarnedPoints: message.unlimitedEarnedPoints,
      unlimitedLikesCount: message.unlimitedLikesCount,
      unlimitedReTweetsCount: message.unlimitedReTweetsCount,
    },
  );

  if (questCompletedTwitterUnlimitedTask) {
    await questProgressModel.setEarnedPoints(
      questCompletedTwitterUnlimitedTask.id,
      questCompletedTwitterUnlimitedTask.unlimitedEarnedPoints,
    );
  } else {
    throw new Error('Error while consuming message from twitter service');
  }
};
