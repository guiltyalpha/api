import { Router } from 'express';
import { getRepository } from 'typeorm';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { updateLoyaltyProjectProgess } from '../../services/loyalty/loyaltyProjectProgress';
import { authMiddleware } from '../../middlewares/authValidating';
import { Investor } from '../../../db/entity';

export const tasks = Router();

tasks.post('/loyalty-tasks/:loyaltyTaskId/completed', async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');
    req['wallet'] = req['wallet'] = '0x27e4a1c1f2e5c1bad6f568cdbc3468bb75c28624';
    const investor = await getRepository(Investor).findOneOrFail({ where: { wallet: req['wallet'] } });

    if (!investor) throw new Error('no such user');
    const success = await completeLoyaltyTask(req['wallet'], loyaltyTaskId, req.body);
    if (success) {
      updateLoyaltyProjectProgess(investor, loyaltyTaskId);
    }

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
