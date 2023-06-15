import { sendMessage } from '../../db/helpers/rabbitmq';
import { twitterTokenModel } from '../../db/models';
import { questCompletedTwitterUnlimitedTasksModel } from '../../db/models/questCompletedTwitterUnlimitedTasksModel';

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
