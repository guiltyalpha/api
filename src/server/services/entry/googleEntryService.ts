import { googleUserModel } from '../../models/googleUserModel';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { googleApiService } from '../../../shared/services/apis/googleApiService';
import { generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';

export const googleEntryService = async (googleEntryDto: GoogleEntryDto) => {
  const googleOauthData = await googleApiService.fetchAccessTokenAndUser(googleEntryDto.code);
  const existedGoogleUser = await googleUserModel.getByGoogleId(googleOauthData.id);
  if (existedGoogleUser) {
    return generateEntryResponse(existedGoogleUser.investorId, existedGoogleUser.googleUsername);
  }

  const investor = await createInvestor();

  const googleUser = await googleUserModel.create({
    investorId: investor.id,
    googleId: googleOauthData.id,
    googleUsername: googleOauthData.name,
    email: googleOauthData.email,
  });

  return generateEntryResponse(googleUser.investorId, googleUser.googleUsername);
};
