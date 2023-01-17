import { sign } from 'jsonwebtoken';

import { getConfig } from '../../config';
import { constants } from '../../config/constants';
import { phoneEndHider } from '../../helpers/phoneHider';

const { APP_SECRET } = getConfig();

export const generateEntryResponse = (investorId: number, entryUsername?: string) => {
  return {
    accessToken: sign({ investorId }, APP_SECRET, { expiresIn: constants.jwt.expiresIn }),
    entryUsername,
  };
};

export const generate2FAEntryResponse = (investorId: number, entryUsername: string, phoneNumber: string) => {
  return {
    accessToken: sign({ investorId }, APP_SECRET + '2fa', { expiresIn: constants.jwt.expiresIn }),
    entryUsername,
    twoFactorAuth: true,
    phoneNumber: phoneEndHider(phoneNumber),
  };
};
