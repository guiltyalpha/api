import { investorService } from '../../../shared/services/investorService';
import { twitterApiService, twitterTokenService, twitterUserService } from '../../../shared/services/socials/twitter';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { generateEntryResponse } from './jwt';

export const twitterEntryService = async (twitterEntryDto: TwitterEntryDto) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterEntryDto);

  const existedTwitterUser = await twitterUserService.getByTwitterId(twitterOathData.results.user_id);
  if (existedTwitterUser) {
    return generateEntryResponse(existedTwitterUser.investorId, existedTwitterUser.twitterUsername);
  }

  const investor = await investorService.create();
  const twitterUser = await twitterUserService.create({
    investorId: investor.id,
    twitterId: twitterOathData.results.user_id,
    twitterUsername: twitterOathData.results.screen_name,
  });

  const accountUsed = await twitterTokenService.isAccountUsed(twitterOathData.results.user_id);
  if (!accountUsed) {
    await twitterTokenService.create({
      investorId: investor.id,
      twitterId: twitterOathData.results.user_id,
      twitterUsername: twitterOathData.results.screen_name,
      oauthAccessToken: twitterOathData.oauthAccessToken,
      oauthAccessTokenSecret: twitterOathData.oauthAccessTokenSecret,
    });
  }

  return generateEntryResponse(twitterUser.investorId, twitterUser.twitterUsername);
};
