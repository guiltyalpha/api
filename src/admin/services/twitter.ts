import { sendMessage } from '../../db/helpers/rabbitmq';
import { taskProgressModel, twitterUserModel } from '../../db/models';
import { TwitterTaskProgressBody } from '../../db/types/interfaces/taskProgress/twitterUnlimited.types';

export const sendAllCompletedTasksToTwitterService = async () => {
  const completedUnlimitedTasks: any = await taskProgressModel.getTwitterUnlimitedTasksForChecking();

  for (const completedUnlimitedTask of completedUnlimitedTasks) {
    const twitterUser = await twitterUserModel.getByInvestorId(completedUnlimitedTask.investorId);

    const oauth = {
      oauthAccessToken: '',
      oauthAccessTokenSecret: '',
      results: {},
    };

    if (twitterUser) {
      oauth.oauthAccessToken = twitterUser?.oauthAccessToken;
      oauth.oauthAccessTokenSecret = twitterUser?.oauthAccessTokenSecret;
      oauth.results = {
        user_id: twitterUser?.twitterId,
        screen_name: twitterUser?.twitterUsername,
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

// export const updateNegativeTweetIdValues = async () => {
//   const completedTwitterTasks = await taskProgressModel.getTwitterUnlimitedTasksForChecking();

//   for (const completedTwitterTask of completedTwitterTasks) {
//     const jsonBody = completedTwitterTask.json as TwitterTaskProgressBody;

//     if (jsonBody.tweetId == '-1') {
//       // await completeLoyaltyTask(
//       //   Number(completedTwitterTask.investorId),
//       //   Number(completedTwitterTask.loyaltyTaskId),
//       //   {},
//       //   'en',
//       // );

//       try {
//         const loyaltyTask: any = await loyaltyTaskModel.getByLoyaltyTaskId(completedTwitterTask.loyaltyTask.id);

//         const status = await isTaskCompleted(Number(completedTwitterTask.investorId), loyaltyTask, {});
//         log.info(`status ${status}`);

//         if (status) {
//           const tweetId = await getTwitterIdForCompletedTask(loyaltyTask, Number(completedTwitterTask.investorId));
//           jsonBody.tweetId = tweetId;
//           await taskProgressModel.save([completedTwitterTask]);
//           log.info('status-updated');
//         }
//       } catch (err) {
//         log.error(err, 'error-on-status-update');
//       }
//     }
//   }
//   return true;
// };
