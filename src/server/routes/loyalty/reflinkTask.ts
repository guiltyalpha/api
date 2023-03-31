import { Router } from 'express';
import { getRepository } from 'typeorm';
import * as path from 'path';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { decryptRefLink } from '../../services/crypto';
import { Investor, LoyaltyTask } from '../../../db/entity';
import { getConfig } from '../../config';
import { ReferralLinkLoyaltyTaskBody } from '../../../shared/types/interfaces/loyalty/tasks';
import { saveQuestProgress } from '../../services/loyalty/questProgress';

const config = getConfig();

export const reflinkLoyaltyTask = Router();

reflinkLoyaltyTask.get('/reflink/:code', async (req, res, next) => {
  try {
    const code = req.params.code;
    const language = req.header('language');
    let redirectLink = config.FRONTEND_DOMAIN;
    if (!code) res.redirect(redirectLink);

    const decodedData = decryptRefLink(code).split(':');

    if (decodedData.length < 3) return res.redirect(redirectLink);
    const loyaltyTaskId = Number(decodedData[0]);
    const investorId = decodedData[1];

    const investor = await getRepository(Investor).findOne({ where: { id: investorId } });
    if (!investor) return res.redirect(redirectLink);

    const success = await completeLoyaltyTask(investor.id, loyaltyTaskId, req.body, language);
    if (success.status) {
      const loyaltyTask = await getRepository(LoyaltyTask).findOneOrFail(loyaltyTaskId);
      const loyaltyTaskBody = loyaltyTask.body as ReferralLinkLoyaltyTaskBody;
      saveQuestProgress(investor, loyaltyTask, { redirectLink: path.join(config.APP_HOST, req.url) });
      redirectLink = loyaltyTaskBody.redirectLink;
    }

    res.redirect(redirectLink);
  } catch (error) {
    res.redirect(config.FRONTEND_DOMAIN);
  }
});
