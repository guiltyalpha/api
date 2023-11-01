import { LoyaltyTask } from '../../../../../db/entity';
import { twitterUserModel } from '../../../../../db/models';
import { LikeTwitterLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { twitterApiRequests } from '../../../apis/twitterApiRequests';

export const isLikeTweetLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const twitterUser = await twitterUserModel.getByInvestorId(investorId);
  if (!twitterUser) {
    throw new BadRequestError(
      BadRequestErrorKeys.UserDoesNotExist,
      `investorId: ${investorId}, does not have twitterUser`,
    );
  }

  const likingTweets = await twitterApiRequests.fetchUserLikingTweets(
    twitterUser.oauthAccessToken,
    twitterUser.oauthAccessTokenSecret,
    twitterUser.twitterId,
  );

  const status = likingTweets.some((elem) => elem.id === (loyaltyTask.body as LikeTwitterLoyaltyTaskBody).tweetId);

  return {
    status: status,
  };
};
