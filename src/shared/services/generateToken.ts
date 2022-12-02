import crypto from 'crypto';
import { sign } from 'jsonwebtoken';

import { getConfig } from '../config';
import { AuthenticationError } from '../errors';

export const generateToken = (login: string, password: string, env: string) => {
  const config = getConfig();

  const hashPassword = crypto
    .createHmac('sha256', config[`${env}_SECRET`])
    .update(password + config[`${env}_SALT`])
    .digest('hex');

  console.log(hashPassword);
  console.log(config[`${env}_PASSWORD`]);

  console.log(login);
  console.log(config[`${env}_LOGIN`]);
  if (hashPassword !== config[`${env}_PASSWORD`] || login !== config[`${env}_LOGIN`]) {
    throw new AuthenticationError('Bad login or password');
  }

  const token = sign({ login: config[`${env}_LOGIN`] }, config[`${env}_SECRET`], { expiresIn: '10m' });

  return token;
};
