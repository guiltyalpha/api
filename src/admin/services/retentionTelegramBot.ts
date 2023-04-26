import { getRepository } from 'typeorm';
import { TwitterUser, GoogleUser, EmailUser, PhoneUser } from '../../db/entity';

export const getTwitterUser = (username: string) => {
  return getRepository(TwitterUser).findOne({ where: { twitterUsername: username } });
};

export const getEmailUser = (email: string) => {
//   encryptedEmail = encrypt(email);
//
//   googleUser = getRepository(GoogleUser).findOne({ where: { email: encryptedEmail } });
//   if (googleUser) {
//     return googleUser;
//   } else {
//     return getRepository(EmailUser).findOne({ where: { email: encryptedEmail } });
//   }
};

export const getPhoneUser = (phone: string) => {
//   encryptedPhone = encrypt(phone);
//
//   return getRepository(PhoneUser).findOne({ where: { phone: encryptedPhone } });
};
