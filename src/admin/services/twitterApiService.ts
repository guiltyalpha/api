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

      if (!data.user_id) {
        throw Error(`Can not find user ${username} with scraperapi`);
      }

      return data.user_id;
    } catch (error) {
      log.error(error.response?.data, 'Error twitter api get username');
      throw new Error(error);
    }
  }
}

export const twitterApiService = new TwitterApiService();
