import { googleUserModel } from '../../../db/models/googleUserModel';
import { GoogleEntryDto } from '../../../db/types/interfaces/entry/googleDto';
import { googleApiService } from '../apis/googleApiService';
import { generate2FAEntryResponse, generateEntryResponse } from './jwt';
import { createInvestor } from '../investor';
import { EntryFlowEnum } from '../../../db/types/interfaces/interface-index';
import { emailUserModel } from '../../../db/models/emailUserModel';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';

export const googleEntryService = async (googleEntryDto: GoogleEntryDto) => {
  const googleOauthData = await googleApiService.fetchAccessTokenAndUser(googleEntryDto.code);
  const emailUser = await emailUserModel.getByEmail(googleOauthData.email);

  if (emailUser && emailUser.confirmed) {
    throw new BadRequestError(BadRequestErrorKeys.UserAlreadyExist);
  }
  const existedGoogleUser = await googleUserModel.getByGoogleId(googleOauthData.id);
  if (existedGoogleUser) {
    if (existedGoogleUser.investor.twoFactorAuth?.confirmed) {
      return generate2FAEntryResponse(
        existedGoogleUser.investorId,
        existedGoogleUser.googleUsername,
        existedGoogleUser.investor.twoFactorAuth.phoneNumber,
      );
    }
    return generateEntryResponse(existedGoogleUser.investorId, EntryFlowEnum.Login, existedGoogleUser.googleUsername);
  }

  const investor = await createInvestor();

  const googleUser = await googleUserModel.create({
    investorId: investor.id,
    googleId: googleOauthData.id,
    googleUsername: googleOauthData.name,
    email: googleOauthData.email,
  });

  return generateEntryResponse(googleUser.investorId, EntryFlowEnum.Create, googleUser.googleUsername);
};
