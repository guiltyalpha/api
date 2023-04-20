import { getRepository } from 'typeorm';
import { TwitterUser, GoogleUser } from '../../db/entity';

export const getTwitterUser = (username: string) => {
  return getRepository(TwitterUser).findOne({ where: { twitterUsername: username } });
};

export const getGoogleUser = (username: string) => {
  return getRepository(GoogleUser).findOne({ where: { googleUsername: username } });
};
