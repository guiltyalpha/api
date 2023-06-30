import { sendMessage } from '../../db/helpers/rabbitmq';
import { taskProgressModel, twitterTokenModel } from '../../db/models';
import { TwitterTaskProgressBody } from '../../db/types/interfaces/taskProgress/twitterUnlimited.types';

export const sendAllCompletedTasksToTwitterService = async () => {
  const completedUnlimitedTasks: any = await taskProgressModel.getTwitterUnlimitedTasksForChecking();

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
      tweetId: (completedUnlimitedTask.json as TwitterTaskProgressBody).tweetId,
      unlimitedEndAt: (completedUnlimitedTask.json as TwitterTaskProgressBody).unlimitedEndAt,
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
