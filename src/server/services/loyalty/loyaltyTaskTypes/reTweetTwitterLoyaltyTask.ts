import { LoyaltyTask } from '../../../../db/entity';
import { ReTweetTwitterLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';
import { twitterGetReTweetsService } from '../../../../shared/services/socials/twitter';
import { ReTweetTwitterLoyaltyTaskDto } from '../../../types/dto/loyalty/ReTweetTwitterLoyaltyTaskDto';
import { bodyValidator } from './bodyValidator';

export const isReTweetTwitterLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, body: any) => {
  const { userTwitterId } = await bodyValidator(ReTweetTwitterLoyaltyTaskDto, body);

  const loyaltyTaskBody = loyaltyTask.body as ReTweetTwitterLoyaltyTaskBody;

  const reTweets = await twitterGetReTweetsService(wallet, loyaltyTaskBody.tweetId);

  const isUserReTweeted = !!reTweets.find((aReTweet) => aReTweet.id === userTwitterId);

  return isUserReTweeted;
};
