import axios from 'axios';
import * as correlator from 'correlation-id';

import { getConfig } from '../../shared/config';
import { logger } from '../../shared/logger';
import { ReCaptchaType } from '../types/recaptcha';

const log = logger(__filename);
const config = getConfig();

export const verifyReCaptcha = async (token: string, type: ReCaptchaType) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'verifyCaptcha' });
  $log.trace('verifyCaptcha');
  try {
    const secret =
      type === ReCaptchaType.invisible ? config.RECAPTCHA_INVISIBLE_SECRET : config.RECAPTCHA_CHECKBOX_SECRET;

    const response = await axios({
      method: 'post',
      baseURL: config.RECAPTCHA_BASE_URL,
      params: {
        secret,
        response: token,
      },
    });

    return !!response.data.success;
  } catch (error) {
    $log.error(error, 'Failed in verifyCaptcha');
    return false;
  }
};
