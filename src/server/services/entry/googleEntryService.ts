import { investorModel } from '../../models/investorModel';
import { googleApiService, googleUserService } from '../../../shared/services/socials/google';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { generateEntryResponse } from './jwt';

export const googleEntryService = async (googleEntryDto: GoogleEntryDto) => {
  const googleOauthData = await googleApiService.fetchAccessTokenAndUser(googleEntryDto.code);
  const existedGoogleUser = await googleUserService.getByGoogleId(googleOauthData.id);
  if (existedGoogleUser) {
    return generateEntryResponse(existedGoogleUser.investorId, existedGoogleUser.googleUsername);
  }

  const investor = await investorModel.create();

  const googleUser = await googleUserService.create({
    investorId: investor.id,
    googleId: googleOauthData.id,
    googleUsername: googleOauthData.name,
    email: googleOauthData.email,
  });

  return generateEntryResponse(googleUser.investorId, googleUser.googleUsername);
};
