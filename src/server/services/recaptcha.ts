import axios from 'axios';
import * as correlator from 'correlation-id';

import { getConfig } from '../config';
import { logger } from './logger';

const log = logger(__filename);
const config = getConfig();
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const verifyReCaptcha = async (token: string): Promise<boolean> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'verifyCaptcha' });
  $log.trace('verifyCaptcha');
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
    $log.error(error, 'Failed in verifyCaptcha');
    dataDogLogger.warn('Failed in verifyCaptcha', error);
    return false;
  }
};
