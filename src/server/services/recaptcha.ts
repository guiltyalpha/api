import axios from 'axios';

import { getConfig } from '../config';
import { Logger } from './logger';

const log = new Logger();
const config = getConfig();



export const verifyReCaptcha = async (token: string): Promise<boolean> => {

  log.info('verifyCaptcha');
  try {
    const response = await axios({
      method: 'post',
      baseURL: config.RECAPTCHA_BASE_URL,
      params: {
        secret: config.RECAPTCHA_INVISIBLE_SECRET,
        response: token,
      },
    });

    return !!response.data.success;
  } catch (error) {
    log.warn(`Failed in verifyCaptcha ${error}`);
    return false;
  }
};
