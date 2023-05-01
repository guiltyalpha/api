import { Router } from 'express';

import { completeLoyaltyTask, enqueueMessage } from '../../services/loyalty/loyaltyTask';
import { authMiddleware } from '../../middlewares/authValidating';
import { parseAuthToken } from '../../helpers';
import { getConfig } from '../../config';
import { getOnboardingTasks } from '../../services/loyalty/loyaltyTask/onboardingTasks';

const { APP_SECRET } = getConfig();

export const loyaltyTasks = Router();

loyaltyTasks.get('/loyalty-tasks/onboarding', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const language = req.header('language');
    const result = await getOnboardingTasks(investorId, language);
    res.send(result);
  } catch (error) {
    next(error);
  }
});

loyaltyTasks.post('/loyalty-tasks/:loyaltyTaskId/completed', authMiddleware, async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    await enqueueMessage(investorId, loyaltyTaskId);
    const language = req.header('language');
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const success = await completeLoyaltyTask(req['investorId'] as number, loyaltyTaskId, req.body, language);

    res.send({ success });
  } catch (error) {
    next(error);
  }
});
