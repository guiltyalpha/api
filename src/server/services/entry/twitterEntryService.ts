import { twitterTokenModel } from '../../../db/models/twitterTokenModel';
import { twitterUserModel } from '../../models/twitterUserModel';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';
import { SocialConnectionError } from '../../../shared/errors/SocialConnectionError';
import { EntryFlowEnum } from '../../types/interfaces';

export const twitterEntryService = async (twitterEntryDto: TwitterEntryDto) => {
  const twitterOathData = await twitterApiService.fetchAuthData(twitterEntryDto);

  const existedTwitterUser = await twitterUserModel.getByTwitterId(twitterOathData.results.user_id);
  if (existedTwitterUser) {
    if (existedTwitterUser.investor.twoFactorAuth?.confirmed) {
      return generate2FAEntryResponse(
        existedTwitterUser.investorId,
        existedTwitterUser.twitterUsername,
        existedTwitterUser.investor.twoFactorAuth.phoneNumber,
      );
    }
    return generateEntryResponse(
      existedTwitterUser.investorId,
      EntryFlowEnum.Login,
      existedTwitterUser.twitterUsername,
    );
  }

  const isTwitterAccountUsed = await twitterTokenModel.getByTwitterId(twitterOathData.results.user_id);
  if (isTwitterAccountUsed)
    throw new SocialConnectionError('Account already in use', twitterOathData.results.screen_name);

  const investor = await createInvestor();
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

  return generateEntryResponse(twitterUser.investorId, EntryFlowEnum.Create, twitterUser.twitterUsername);
};
