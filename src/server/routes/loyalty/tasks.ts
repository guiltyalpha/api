import { Router } from 'express';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { updateLoyaltyProjectProgress } from '../../services/loyalty/loyaltyProjectProgress';
import { authMiddleware } from '../../middlewares/authValidating';

export const tasks = Router();

tasks.post('/loyalty-tasks/:loyaltyTaskId/completed', authMiddleware, async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const success = await completeLoyaltyTask(req['wallet'], loyaltyTaskId, req.body);

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
