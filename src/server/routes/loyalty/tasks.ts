import { Router } from 'express';
import { getRepository } from 'typeorm';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { updateLoyaltyProjectProgress } from '../../services/loyalty/loyaltyProjectProgress';
import { authMiddleware } from '../../middlewares/authValidating';
import { Investor } from '../../../db/entity';

export const tasks = Router();

tasks.post('/loyalty-tasks/:loyaltyTaskId/completed', authMiddleware, async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const investor = await getRepository(Investor).findOneOrFail({ where: { wallet: req['wallet'] } });

    if (!investor) throw new Error('no such user');
    const success = await completeLoyaltyTask(req['wallet'], loyaltyTaskId, req.body);

    if (success.status) {
      success.body = await updateLoyaltyProjectProgress(investor, loyaltyTaskId, req.body);
    }

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
