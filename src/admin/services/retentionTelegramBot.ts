import { getRepository } from 'typeorm';
import { GoogleUser, TwitterToken } from '../../db/entity';

export const getTwitterUser = (username: string) => {
  return getRepository(TwitterToken).findOne({ where: { twitterUsername: username } });
};

export const getGoogleUser = (username: string) => {
  return getRepository(GoogleUser).findOne({ where: { googleUsername: username } });
};
