import { Router } from 'express';

import { tasks } from './tasks';
import { authMiddleware } from '../../middlewares/authValidating';

export const loyalty = Router();

loyalty.use('/loyalty', tasks);

loyalty.get('/loyalty', authMiddleware, (req, res, next) => {
  try {
    res.send(`demo loyalty endpoint, your wallet is ${req['wallet']}`);
  } catch (error) {
    next(error);
  }
});
