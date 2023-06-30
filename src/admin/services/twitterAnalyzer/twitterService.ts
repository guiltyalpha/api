import { pullMessage, sendMessage } from '../../../db/helpers/rabbitmq';
import { questProgressModel, taskProgressModel } from '../../../db/models';
import { TwitterTaskProgressBody } from '../../../db/types/interfaces/taskProgress/twitterUnlimited.types';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const handleMessageFromTwitterService = async () => {
  const message = await pullMessage();

  dataDogLogger.info({ originalUrl: 'handleMessageFromTwitterService' }, { ...message });

  if (message) {
    const previousCompletedTwitterTask = await taskProgressModel.getOneByConditionsWithRelations({
      loyaltyTaskId: message.taskId,
      investorId: message.investorId,
    });

    const questCompletedTwitterUnlimitedTask = await taskProgressModel.patchTwitterUnlimitedTasks(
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
      const prevJsonBody = previousCompletedTwitterTask.json as TwitterTaskProgressBody;
      const completedJsonBody = questCompletedTwitterUnlimitedTask.json as TwitterTaskProgressBody;

      await taskProgressModel.save([
        {
          ...questCompletedTwitterUnlimitedTask,
          earnedPoints:
            questCompletedTwitterUnlimitedTask.earnedPoints -
            (prevJsonBody.unlimitedEarnedPoints || 0) +
            (completedJsonBody.unlimitedEarnedPoints || 0),
        },
      ]);

      const questProgress = await questProgressModel.getByInvestorIdAndProjectId(
        previousCompletedTwitterTask.investorId,
        previousCompletedTwitterTask.loyaltyProjectId,
      );

      if (!questProgress) throw new Error();

      await questProgressModel.decrementEarnedPoints(questProgress.id, prevJsonBody.unlimitedEarnedPoints || 0);

      await questProgressModel.incrementEarnedPoints(questProgress.id, completedJsonBody.unlimitedEarnedPoints || 0);
    } else {
      throw new Error('Error while consuming message from twitter service');
    }
  }
};

export const getTweetIdsAndEnqueue = async () => {
  const questCompletedTwitterUnlimitedTask = await taskProgressModel.getTwitterUnlimitedTasksForChecking();

  const tweetIds = questCompletedTwitterUnlimitedTask.map((elem) => {
    const jsonBody = elem.json as TwitterTaskProgressBody;

    return {
      unlimitedEndAt: jsonBody.unlimitedEndAt,
      tweetId: jsonBody.tweetId,
      loyaltyTaskType: elem.loyaltyTask.type,
      loyaltyTaskBody: elem.loyaltyTask.body,
    };
  });

  dataDogLogger.info({ originalUrl: 'getTweetIdsAndEnqueue' }, { tweetIds });

  await sendMessage(tweetIds, process.env.TWEET_IDS_QUEUE_NAME);
};
