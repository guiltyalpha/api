import { twitterTokenModel } from '../../../db/models/twitterTokenModel';
import { twitterUserModel } from '../../../db/models/twitterUserModel';
import { TwitterEntryDto } from '../../types/dto/entry/twitterDto';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';
import { SocialConnectionError } from '../../errors';
import { EntryFlowEnum } from '../../types/interfaces';

export class TwitterEntryService {
  async login(twitterEntryDto: TwitterEntryDto) {
    const twitterOathData = await twitterApiService.fetchAuthData(twitterEntryDto);

    const existedTwitterUser = await twitterUserModel.getByTwitterId(twitterOathData.results.user_id);

    if (!existedTwitterUser)
      throw new SocialConnectionError('Account was not found', twitterOathData.results.screen_name);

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

  async signUp(twitterEntryDto: TwitterEntryDto) {
    const twitterOathData = await twitterApiService.fetchAuthData(twitterEntryDto);
    const existedTwitterUser = await twitterUserModel.getByTwitterId(twitterOathData.results.user_id);

    if (existedTwitterUser)
      throw new SocialConnectionError('Account already in use', twitterOathData.results.screen_name);

    const isTwitterAccountUsed = await twitterTokenModel.getAllByTwitterId(twitterOathData.results.user_id);
    if (isTwitterAccountUsed.length > 0) {
      // error only for new users
      const newAccount = isTwitterAccountUsed.find((acc) => acc.investor?.username); // old users don't have a username
      if (newAccount) throw new SocialConnectionError('Account already in use', twitterOathData.results.screen_name);
    }

    const investor = await createInvestor();
    const twitterUser = await twitterUserModel.create({
      investorId: investor.id,
      twitterId: twitterOathData.results.user_id,
      twitterUsername: twitterOathData.results.screen_name,
    });

    await twitterTokenModel.create({
      investorId: investor.id,
      twitterId: twitterOathData.results.user_id,
      twitterUsername: twitterOathData.results.screen_name,
      oauthAccessToken: twitterOathData.oauthAccessToken,
      oauthAccessTokenSecret: twitterOathData.oauthAccessTokenSecret,
    });

    return generateEntryResponse(twitterUser.investorId, EntryFlowEnum.Create, twitterUser.twitterUsername);
  }
}

export const twitterEntryService = new TwitterEntryService();
