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
    const phoneUser = getRepository(PhoneUser).create(createPhoneUserData);
    return getRepository(PhoneUser).save(phoneUser);
  }

  getOneById(id: number) {
    return getRepository(PhoneUser).findOne({ where: { id } });
  }

  update(phoneUser: PhoneUser) {
    return getRepository(PhoneUser).save(phoneUser);
  }
}

export const phoneUserModel = new PhoneUserModel();
