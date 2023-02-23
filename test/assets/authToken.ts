import { sign } from 'jsonwebtoken';

import { getConfig } from '../../src/server/config';
import { constants } from '../../src/server/config/constants';

const { APP_SECRET } = getConfig();

const TEST_WALLET = '0x401f4e4e07092d49b4aebcaff3527bcb688846cf';

export const testWallet = TEST_WALLET;

export const getAuthToken = () =>
  sign({ wallet: TEST_WALLET }, APP_SECRET, { expiresIn: constants.jwt.accessExpiresIn });
