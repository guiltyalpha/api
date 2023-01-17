import { googleUserModel } from '../../models/googleUserModel';
import { GoogleEntryDto } from '../../types/dto/entry/googleDto';
import { googleApiService } from '../../../shared/services/apis/googleApiService';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';
import { sendVerificationCode } from '../2fa';

export const googleEntryService = async (googleEntryDto: GoogleEntryDto) => {
  const googleOauthData = await googleApiService.fetchAccessTokenAndUser(googleEntryDto.code);
  const existedGoogleUser = await googleUserModel.getByGoogleId(googleOauthData.id);
  if (existedGoogleUser) {
    if (existedGoogleUser.investor.twoFactorAuth?.confirmed) {
      await sendVerificationCode(existedGoogleUser.investorId);
      return generate2FAEntryResponse(
        existedGoogleUser.investorId,
        existedGoogleUser.googleUsername,
        existedGoogleUser.investor.twoFactorAuth.phoneNumber,
      );
    }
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
