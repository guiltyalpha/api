import { getRepository } from 'typeorm';
import { TwitterUser, GoogleUser, EmailUser, PhoneUser } from '../../db/entity';

export const getTwitterUser = (username: string) => {
  return getRepository(TwitterUser).findOne({ where: { twitterUsername: username } });
};

export const getEmailUser = (email: string) => {
  const googleUser = getRepository(GoogleUser).findOne({ where: { email: email } });
  if (googleUser) {
    return googleUser;
  } else {
    return getRepository(EmailUser).findOne({ where: { email: email } });
  }
};

export const getPhoneUser = (phone: string) => {
  return getRepository(PhoneUser).findOne({ where: { phone: phone } });
};
