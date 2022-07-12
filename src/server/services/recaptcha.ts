import axios from 'axios';
import * as correlator from 'correlation-id';

import { getConfig } from '../../shared/config';
import { logger } from '../../shared/logger';

const log = logger(__filename);
const config = getConfig();

export const verifyReCaptcha = async (token: string) => {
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
    return false;
  }
};
