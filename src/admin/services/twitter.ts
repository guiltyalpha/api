import { sendMessage } from '../../db/helpers/rabbitmq';
import { twitterTokenModel } from '../../db/models';
import { loyaltyTaskModel } from '../../db/models/loyaltyTaskModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { isTaskCompleted } from '../../server/services/loyalty/loyaltyTask/loyaltyTaskTypes';
import { getTwitterIdForCompletedTask } from '../../server/services/loyalty/loyaltyTask/unlimitedFeature';
import { logger } from './logger';
const log = logger(__filename);

export const sendAllCompletedTasksToTwitterService = async () => {
  const completedUnlimitedTasks: any = await questCompletedTwitterUnlimitedTasksModel.getForChecking();

  for (const completedUnlimitedTask of completedUnlimitedTasks) {
    const twitterToken = await twitterTokenModel.getByInvestorId(completedUnlimitedTask.investorId);

    const oauth = {
      oauthAccessToken: '',
      oauthAccessTokenSecret: '',
      results: {},
    };

    if (twitterToken) {
      oauth.oauthAccessToken = twitterToken?.oauthAccessToken;
      oauth.oauthAccessTokenSecret = twitterToken?.oauthAccessTokenSecret;
      oauth.results = {
        user_id: twitterToken?.twitterId,
        screen_name: twitterToken?.twitterUsername,
      };
    }

    const message = {
      investorId: completedUnlimitedTask.investorId,
      taskId: completedUnlimitedTask.loyaltyTaskId,
      tweetId: completedUnlimitedTask.tweetId,
      unlimitedEndAt: completedUnlimitedTask.unlimitedEndAt,
      pointsPerLike: 1,
      pointsPerReTweet: 1,
      oauth,
    };

    if (
      completedUnlimitedTask &&
      completedUnlimitedTask?.loyaltyTask?.body?.additionalProgram?.pointsPerLike &&
      completedUnlimitedTask?.loyaltyTask?.body?.additionalProgram?.pointsPerReTweet
    ) {
      message.pointsPerLike = completedUnlimitedTask?.loyaltyTask?.body?.additionalProgram?.pointsPerLike;
      message.pointsPerReTweet = completedUnlimitedTask?.loyaltyTask?.body?.additionalProgram?.pointsPerReTweet;
    }

    await sendMessage(message, process.env.TWITTER_SERVICE_RABBITMQ_QUEUE_NAME);
  }

  return {
    completedUnlimitedTasksCount: completedUnlimitedTasks.length,
  };
};

export const updateNegativeTweetIdValues = async () => {
  const completedTwitterTasks = await questCompletedTwitterUnlimitedTasksModel.getForChecking();

  for (const completedTwitterTask of completedTwitterTasks) {
    if (completedTwitterTask.tweetId == '-1') {
      // await completeLoyaltyTask(
      //   Number(completedTwitterTask.investorId),
      //   Number(completedTwitterTask.loyaltyTaskId),
      //   {},
      //   'en',
      // );

      try {
        const loyaltyTask: any = await loyaltyTaskModel.getByLoyaltyTaskId(completedTwitterTask.loyaltyTask.id);

        const status = await isTaskCompleted(Number(completedTwitterTask.investorId), loyaltyTask, {});
        log.info(`status ${status}`);

        if (status) {
          const tweetId = await getTwitterIdForCompletedTask(loyaltyTask, Number(completedTwitterTask.investorId));
          completedTwitterTask.tweetId = tweetId;
          await questCompletedTwitterUnlimitedTasksModel.update(completedTwitterTask);
          log.info('status-updated');
        }
      } catch (err) {
        log.error(err, 'error-on-status-update');
      }
    }
  }
  return true;
};
