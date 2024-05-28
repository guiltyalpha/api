import { LoyaltyTask } from '../../../../../db/entity';
import { twitterUserModel } from '../../../../../db/models';
import { TweetTwitterLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { twitterApiService } from '../../../apis/twitterApiService';

export const isTweetTweetLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const twitterUser = await twitterUserModel.getByInvestorId(investorId);
  if (!twitterUser) {
    throw new BadRequestError(
      BadRequestErrorKeys.UserDoesNotExist,
      `investorId: ${investorId}, does not have twitterUser`,
    );
  }

  const tweets = await twitterApiService.getTweetsByUsername(twitterUser.twitterUsername);
  const isPosted = tweets.some((tweet) =>
    tweet.full_text.includes((loyaltyTask.body as TweetTwitterLoyaltyTaskBody).tweetText),
  );

  return { status: isPosted };
};
