import { sign } from 'jsonwebtoken';

import { getConfig } from '../../config';
import { constants } from '../../config/constants';

const { APP_SECRET } = getConfig();

export const generateEntryResponse = (investorId: number) => {
  return {
    accessToken: sign({ investorId }, APP_SECRET, { expiresIn: constants.jwt.expiresIn }),
  };
};
