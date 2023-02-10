import { Router } from 'express';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { authMiddleware } from '../../middlewares/authValidating';
import { parseAuthToken } from '../../../shared/helpers/parseAuthTorn';
import { getConfig } from '../../config';
import { getOnboardingTasks } from '../../services/loyalty/loyaltyTask/onboardingTasks';

const { APP_SECRET } = getConfig();

export const loyaltyTasks = Router();

loyaltyTasks.get('/loyalty-tasks/onboarding', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const result = await getOnboardingTasks(investorId);
    res.send(result);
  } catch (error) {
    next(error);
  }
});

loyaltyTasks.post('/loyalty-tasks/:loyaltyTaskId/completed', authMiddleware, async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const success = await completeLoyaltyTask(req['investorId'] as number, loyaltyTaskId, req.body);

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
