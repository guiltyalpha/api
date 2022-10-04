import { Router } from 'express';
import { getRepository } from 'typeorm';
import * as path from 'path';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { updateLoyaltyProjectProgress } from '../../services/loyalty/loyaltyProjectProgress';
import { decryptRefLink } from '../../services/crypto';
import { Investor } from '../../../db/entity';
import { getConfig } from '../../config';

const config = getConfig();

export const reflinkLoyaltyTask = Router();

reflinkLoyaltyTask.get('/reflink/:code', async (req, res, next) => {
  try {
    const code = req.params.code;
    let redirectLinlk = config.FORNTEND_DOMAIN;
    if (!code) res.redirect(redirectLinlk);

    const decodedData = decryptRefLink(code).split(':');

    if (decodedData.length < 3) res.redirect(redirectLinlk);
    const loyaltyTaskId = Number(decodedData[0]);
    const investorId = decodedData[1];

    const investor = await getRepository(Investor).findOneOrFail({ where: { id: investorId } });

    if (!investor) res.redirect(redirectLinlk);

    const success = await completeLoyaltyTask(investor.wallet, loyaltyTaskId, req.body);
    if (success.status) {
      updateLoyaltyProjectProgress(investor, loyaltyTaskId, { redirectLink: path.join(config.APP_HOST, req.url) });
      redirectLinlk = success.body.redirectLink;
    }

    res.redirect(redirectLinlk);
  } catch (error) {
    res.redirect(config.FORNTEND_DOMAIN);
  }
});
