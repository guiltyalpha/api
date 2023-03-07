import { getRepository } from 'typeorm';

import { EmailUser } from '../entity';

interface CreateEmailUserDto {
  email: string;
  password: string;
}

class EmailUserModel {
  getByEmail(email: string) {
    return getRepository(EmailUser).findOne({
      where: { email },
    });
  }

  getOneById(id: number) {
    return getRepository(EmailUser).findOne({ where: { id } });
  }

  create(createEmailUserData: CreateEmailUserDto) {
    const emailUser = getRepository(EmailUser).create(createEmailUserData);
    return getRepository(EmailUser).save(emailUser);
  }

  update(emailUser: EmailUser) {
    return getRepository(EmailUser).save(emailUser);
  }
}

export const emailUserModel = new EmailUserModel();
