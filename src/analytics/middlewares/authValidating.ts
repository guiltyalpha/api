import { verify } from 'jsonwebtoken';

import { getConfig } from '../config';

import { AuthenticationError } from '../../shared/errors';

const { ANALYTICS_LOGIN, ANALYTICS_SECRET } = getConfig();

export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return next(new AuthenticationError('authorization header is required'));
  }
  const payload = verify(token, ANALYTICS_SECRET) as { login: string };

  if (payload.login !== ANALYTICS_LOGIN) throw new Error();

  next();
};
