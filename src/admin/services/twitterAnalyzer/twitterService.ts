import { QuestCompletedTwitterUnlimitedTasks } from '../../../db/entity';
import { pullMessage, sendMessage } from '../../../db/helpers/rabbitmq';
import { questProgressModel } from '../../../db/models';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const handleMessageFromTwitterService = async () => {
  const message = await pullMessage();

  dataDogLogger.info({ originalUrl: 'handleMessageFromTwitterService' }, { ...message });

  if (message) {
    const previousCompletedTwitterTask = await questCompletedTwitterUnlimitedTasksModel.getOneByLoyaltyTaskId(
      message.taskId,
      message.investorId,
    );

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

    if (
      previousCompletedTwitterTask &&
      questCompletedTwitterUnlimitedTask &&
      previousCompletedTwitterTask.id == questCompletedTwitterUnlimitedTask.id
    ) {
      await questProgressModel.decrementEarnedPoints(
        previousCompletedTwitterTask.questProgressId,
        previousCompletedTwitterTask.unlimitedEarnedPoints,
      );

      await questProgressModel.incrementEarnedPoints(
        questCompletedTwitterUnlimitedTask.questProgressId,
        questCompletedTwitterUnlimitedTask.unlimitedEarnedPoints,
      );
    } else {
      throw new Error('Error while consuming message from twitter service');
    }
  }
};

export const getTweetIdsAndEnqueue = async () => {
  const questCompletedTwitterUnlimitedTask: QuestCompletedTwitterUnlimitedTasks[] =
    await questCompletedTwitterUnlimitedTasksModel.getForChecking();

  const tweetIds = questCompletedTwitterUnlimitedTask.map((elem) => ({
    unlimitedEndAt: elem.unlimitedEndAt,
    tweetId: elem.tweetId,
    loyaltyTaskType: elem.loyaltyTask.type,
    loyaltyTaskBody: elem.loyaltyTask.body,
  }));

  dataDogLogger.info({ originalUrl: 'getTweetIdsAndEnqueue' }, { tweetIds });

  await sendMessage(tweetIds, process.env.TWEET_IDS_QUEUE_NAME);
};
