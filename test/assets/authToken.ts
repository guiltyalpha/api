import { sign } from 'jsonwebtoken';

import { getConfig } from '../../src/server/config';
import { constants } from '../../src/server/config/constants';

const { APP_SECRET } = getConfig();

export const getAuthToken = () =>
  sign({ wallet: '0x401f4e4e07092d49b4aebcaff3527bcb688846cf' }, APP_SECRET, { expiresIn: constants.jwt.expiresIn });
