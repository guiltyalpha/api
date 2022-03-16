import crypto from 'crypto';
import { sign } from 'jsonwebtoken';

import { getConfig } from '../config';

export const generateToken = (login: string, password: string) => {
  const config = getConfig();

  const hashPassword = crypto
    .createHmac('sha256', config.ADMIN_SECRET)
    .update(password + config.ADMIN_SALT)
    .digest('hex');

  if (hashPassword !== config.ADMIN_PASSWORD || login !== config.ADMIN_LOGIN) {
    throw new Error('Bad login or password');
  }

  const token = sign({ login: config.ADMIN_LOGIN }, config.ADMIN_SECRET, { expiresIn: '10m' });

  return token;
};
