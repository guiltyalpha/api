import { investorModel } from '../../models/investorModel';
import { twitterTokenModel } from '../../../db/models/twitterTokenModel';
import { twitterUserModel } from '../../models/twitterUserModel';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { generateEntryResponse } from './jwt';

export const twitterEntryService = async (twitterEntryDto: TwitterEntryDto) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterEntryDto);

  const existedTwitterUser = await twitterUserModel.getByTwitterId(twitterOathData.results.user_id);
  if (existedTwitterUser) {
    return generateEntryResponse(existedTwitterUser.investorId, existedTwitterUser.twitterUsername);
  }

  const investor = await investorModel.create();
  const twitterUser = await twitterUserModel.create({
    investorId: investor.id,
    twitterId: twitterOathData.results.user_id,
    twitterUsername: twitterOathData.results.screen_name,
  });

  const accountUsed = await twitterTokenModel.isAccountUsed(twitterOathData.results.user_id);
  if (!accountUsed) {
    await twitterTokenModel.create({
      investorId: investor.id,
      twitterId: twitterOathData.results.user_id,
      twitterUsername: twitterOathData.results.screen_name,
      oauthAccessToken: twitterOathData.oauthAccessToken,
      oauthAccessTokenSecret: twitterOathData.oauthAccessTokenSecret,
    });
  }

  return generateEntryResponse(twitterUser.investorId, twitterUser.twitterUsername);
};
