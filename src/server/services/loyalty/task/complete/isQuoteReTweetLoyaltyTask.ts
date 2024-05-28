import { LoyaltyTask } from '../../../../../db/entity';
import { twitterUserModel } from '../../../../../db/models';
import { ReTweetQuoteTwitterLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { twitterApiRequests } from '../../../apis/twitterApiRequests';
import { twitterApiService } from '../../../apis/twitterApiService';

export const isReTweetQuoteLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const twitterUser = await twitterUserModel.getByInvestorId(investorId);
  if (!twitterUser) {
    throw new BadRequestError(
      BadRequestErrorKeys.UserDoesNotExist,
      `investorId: ${investorId}, does not have twitterUser`,
    );
  }

  const tweets = await twitterApiService.getTweetsByUsername(twitterUser.twitterUsername);
  const isQuoteReTweeted = tweets.some((tweet) =>
    tweet.quoted_status_id_str.includes((loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody).tweetId),
  );

  return { status: isQuoteReTweeted };

  // TODO: should be refactored once we have enougth twitter request limit
  // try {
  //   const userTweets = await twitterApiRequests.fetchUserTweets(
  //     twitterUser.oauthAccessToken,
  //     twitterUser.oauthAccessTokenSecret,
  //     twitterUser.twitterId,
  //   );

  //   const status = userTweets.some(
  //     (elem) =>
  //       elem.referenced_tweets[0].type === 'quoted' &&
  //       elem.referenced_tweets[0].id === (loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody).tweetId,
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
