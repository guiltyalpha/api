import { logger } from './logger';
import axios from 'axios';
import { getConfig } from '../config';

const log = logger(__filename);
const { SCRAPERAPI_KEY } = getConfig();

class TwitterApiService {
  async fetchTwitterIdByUsername(username: string) {
    try {
      const { data } = await axios.get(
        `https://api.scraperapi.com/structured/twitter/v2/profile?api_key=${SCRAPERAPI_KEY}&user=${username}`,
      );

      const data = response.data;

      if (!data.data || !data.data.id) {
        throw new Error(`Cannot find user ${username} with the Twitter API`);
      }

      return data.user_id;
    } catch (error) {
      console.error(error);
      throw new Error('Error fetching Twitter user ID');
    }
  }
}

export const twitterApiService = new TwitterApiService();
