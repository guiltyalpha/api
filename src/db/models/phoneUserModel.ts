import { getRepository } from 'typeorm';

import { PhoneUser } from '../entity';

interface CreatePhoneUserDto {
  phone: string;
  password: string;
}

class PhoneUserModel {
  getByPhone(phone: string) {
    return getRepository(PhoneUser).findOne({
      where: { phone },
      relations: ['investor', 'investor.twoFactorAuth'],
    });
  }

  create(createPhoneUserData: CreatePhoneUserDto) {
    const emailUser = getRepository(PhoneUser).create(createPhoneUserData);
    return getRepository(PhoneUser).save(emailUser);
  }
}

export const phoneUserModel = new PhoneUserModel();
