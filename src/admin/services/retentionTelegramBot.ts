import { getRepository } from 'typeorm';
import { TwitterUser } from '../../db/entity/TwitterUser';
import { GoogleUser } from '../../db/entity/GoogleUser';

export const getTwitterUser = (username: string) => {
  const twitterUsers = getRepository(TwitterUser);
  return twitterUsers.findOne({ where: { twitterUsername: username } });
};

export const getGoogleUser = (username: string) => {
  const googleUsers = getRepository(GoogleUser);
  return googleUsers.findOne({ where: { googleUsername: username } });
};
