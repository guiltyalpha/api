import { Router } from 'express';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { authMiddleware } from '../../middlewares/authValidating';

export const loyaltyTasks = Router();

loyaltyTasks.post('/loyalty-tasks/:loyaltyTaskId/completed', authMiddleware, async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    const language = req.header('language');
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const success = await completeLoyaltyTask(req['investorId'] as number, loyaltyTaskId, req.body, language);

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
