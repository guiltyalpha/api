import { verify } from 'jsonwebtoken';

import { getConfig } from '../config';

const { APP_SECRET } = getConfig();

export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) next(new Error('wrong token'));
  const { investorId } = verify(token, APP_SECRET) as { investorId: number };

  if (!investorId) next(new Error('wrong token'));
  req.investorId = investorId;

  next();
};

export const auth2FAMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) next(new Error('wrong token'));
  const { investorId } = verify(token, APP_SECRET + '2fa') as { investorId: number };

  if (!investorId) next(new Error('wrong token'));
  req.investorId = investorId;

  next();
};
