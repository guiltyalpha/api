import { Router } from 'express';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
// import { authMiddleware } from '../../middlewares/authValidating';

export const tasks = Router();

tasks.post('/loyalty-tasks/:loyaltyTaskId/completed', async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const success = await completeLoyaltyTask(loyaltyTaskId, req.body);

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
