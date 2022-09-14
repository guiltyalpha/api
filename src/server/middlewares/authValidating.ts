import { verify } from 'jsonwebtoken';

import { getConfig } from '../config';

const { APP_SECRET } = getConfig();

export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return next(new Error('authorization header is required'));
  }

  const { wallet } = verify(token, APP_SECRET) as { wallet: string };

  if (!wallet) next(new Error('wrong token'));
  req.wallet = wallet;
  next();
};
