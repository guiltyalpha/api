import { sign } from 'jsonwebtoken';

import { getConfig } from '../config';

export const generateToken = (login: string, password: string, env: string) => {
  const config = getConfig();
  return sign({ login: config[`${env}_LOGIN`] }, config[`${env}_SECRET`], { expiresIn: '10m' });
};
