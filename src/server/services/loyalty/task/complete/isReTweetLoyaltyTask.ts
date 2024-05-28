import { LoyaltyTask } from '../../../../../db/entity';
import { twitterUserModel } from '../../../../../db/models';
import { ReTweetTwitterLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { twitterApiService } from '../../../apis/twitterApiService';

export const isReTweetLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const twitterUser = await twitterUserModel.getByInvestorId(investorId);
  if (!twitterUser) {
    throw new BadRequestError(
      BadRequestErrorKeys.UserDoesNotExist,
      `investorId: ${investorId}, does not have twitterUser`,
    );
  }

  const isRetweeted = await twitterApiService.isTweetRetweetedByUser(
    (loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody).tweetId,
    investorId,
  );

  return { status: isRetweeted };

  // TODO: should be refactored once we have enougth twitter request limit
  // try {
  //   const userTweets = await twitterApiRequests.fetchUserTweets(
  //     twitterUser.oauthAccessToken,
  //     twitterUser.oauthAccessTokenSecret,
  //     twitterUser.twitterId,
  //   );

  //   const status = userTweets.some(
  //     (elem) =>
  //       elem.referenced_tweets[0].type === 'retweeted' &&
  //       elem.referenced_tweets[0].id === (loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody).tweetId,
  //   );

  //   return {
  //     status: status,
  //   };
  // } catch (err) {
  //   if (err.body.statusCode === 429) {
  //     return {
  //       status: true,
  //     };
  //   } else {
  //     throw err;
  //   }
  // }
};
