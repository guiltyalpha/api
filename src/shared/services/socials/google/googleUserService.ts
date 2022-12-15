import { getRepository } from 'typeorm';

import { GoogleUser } from '../../../../db/entity';

interface CreateGoogleUserDto {
  googleId: string;
  googleUsername: string;
  email: string;
  investorId: number;
}

class GoogleUserService {
  getByGoogleId(googleId: string) {
    return getRepository(GoogleUser).findOne({ googleId });
  }

  create(createGoogleUserData: CreateGoogleUserDto) {
    const googleUser = getRepository(GoogleUser).create(createGoogleUserData);
    return getRepository(GoogleUser).save(googleUser);
  }
}

export const googleUserService = new GoogleUserService();
