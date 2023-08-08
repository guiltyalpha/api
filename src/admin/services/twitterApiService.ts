import { logger } from './logger';
import axios from 'axios';
import { getConfig } from '../config';
import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../server/errors';

const log = logger(__filename);
const { TWITTER_APP_BEARER_TOKEN } = getConfig();

class TwitterApiService {
  async fetchTwitterIdByUsername(username: string): Promise<string> {
    try {
      const response = await axios.get(`https://api.twitter.com/2/users/by/username/${username}`, {
        headers: {
          Authorization: `Bearer ${TWITTER_APP_BEARER_TOKEN}`,
        },
      });

      const data = response.data;

      if (!data.data || !data.data.id) {
        throw new NotFoundError(NotFoundErrorKeys.NotFound, `Cannot find user ${username} with the Twitter API`);
      }

      return data.data.id;
    } catch (error) {
      console.error(error);
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching Twitter user ID');
    }
  }
}

export const twitterApiService = new TwitterApiService();
