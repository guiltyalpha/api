import { pullMessage } from '../../../db/helpers/rabbitmq';
import { questProgressModel } from '../../../db/models';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';

export const handleMessageFromTwitterService = async () => {
  const message = await pullMessage();

  if (!message) {
    console.log('nothing to consume from twitter service');
    return;
  } else {
    const questCompletedTwitterUnlimitedTask = await questCompletedTwitterUnlimitedTasksModel.patch(
      message.tweetId,
      message.taskId,
      message.investorId,
      {
        unlimitedEarnedPoints: message.score,
        unlimitedLikesCount: message.likesCount,
        unlimitedReTweetsCount: message.reTweetCount,
      },
    );

    if (questCompletedTwitterUnlimitedTask) {
      await questProgressModel.setEarnedPoints(
        questCompletedTwitterUnlimitedTask.questProgressId,
        questCompletedTwitterUnlimitedTask.unlimitedEarnedPoints,
      );
    } else {
      throw new Error('Error while consuming message from twitter service');
    }
  }
};
