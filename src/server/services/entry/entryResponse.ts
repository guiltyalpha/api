import { sign } from 'jsonwebtoken';
import { DiscordUser, GoogleUser, TwitterUser } from '../../../db/entity';
import { getConfig } from '../../config';
import { constants } from '../../config/constants';

const { APP_SECRET } = getConfig();

interface EntryResponse {
  accessToken: string;
  twitterUsername?: string;
  discordUsername?: string;
  googleUsername?: string;
}

export const generateEntryResponse = (entryUser: TwitterUser | DiscordUser | GoogleUser) => {
  const response: EntryResponse = {
    accessToken: sign({ investorId: entryUser.investorId }, APP_SECRET, { expiresIn: constants.jwt.expiresIn }),
  };

  if (entryUser['twitterUsername']) {
    response.twitterUsername = entryUser['twitterUsername'];
  }
  if (entryUser['discordUsername']) {
    response.twitterUsername = entryUser['discordUsername'];
  }
  if (entryUser['googleUsername']) {
    response.twitterUsername = entryUser['googleUsername'];
  }

  return response;
};
