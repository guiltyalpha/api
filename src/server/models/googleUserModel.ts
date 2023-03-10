import { getRepository } from 'typeorm';

import { GoogleUser } from '../../db/entity';

interface CreateGoogleUserDto {
  googleId: string;
  googleUsername: string;
  email: string;
  investorId: number;
}

class GoogleUserModel {
  getByGoogleId(googleId: string) {
    return getRepository(GoogleUser).findOne({
      where: { googleId },
      relations: ['investor', 'investor.twoFactorAuth'],
    });
  }

  create(createGoogleUserData: CreateGoogleUserDto) {
    const googleUser = getRepository(GoogleUser).create(createGoogleUserData);
    return getRepository(GoogleUser).save(googleUser);
  }
}

export const googleUserModel = new GoogleUserModel();
