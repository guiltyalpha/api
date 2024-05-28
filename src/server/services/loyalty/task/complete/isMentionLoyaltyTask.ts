import { LoyaltyTask } from '../../../../../db/entity';
import { twitterUserModel } from '../../../../../db/models';
import { MentionTwitterLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { twitterApiService } from '../../../apis/twitterApiService';

export const isMentionLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const twitterUser = await twitterUserModel.getByInvestorId(investorId);
  if (!twitterUser) {
    throw new BadRequestError(
      BadRequestErrorKeys.UserDoesNotExist,
      `investorId: ${investorId}, does not have twitterUser`,
    );
  }

  const tweets = await twitterApiService.getTweetsByUsername(twitterUser.twitterUsername);
  const isMentioned = tweets.some((tweet) =>
    tweet.full_text.includes(`${(loyaltyTask.body as MentionTwitterLoyaltyTaskBody).mentionUserName}`),
  );
  return { status: isMentioned };

  // TODO: should be refactored once we have enougth twitter request limit
  // try {
  //   const userTweets = await twitterApiRequests.fetchUserTweets(
  //     twitterUser.oauthAccessToken,
  //     twitterUser.oauthAccessTokenSecret,
  //     twitterUser.twitterId,
  //   );

  //   const status = userTweets.some((elem) =>
  //     elem.text.includes((loyaltyTask.body as MentionTwitterLoyaltyTaskBody).mentionUserName),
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
