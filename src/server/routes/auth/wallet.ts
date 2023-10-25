import { Router } from 'express';

import { authMiddleware } from '../../middlewares/authValidating';
import { RequestLogger } from '../../services/logger';
import { addExperience, subtractExperiencePoints } from '../../services/experience';
import { userNameValidating } from '../../middlewares/usernameValidating';
import { bodyValidator } from '../../helpers';
import { UpdateInvestorDto } from '../../../db/types/interfaces/InvestorDto';
import { connectWallet, disconnectWallet } from '../../services/socialAuth/wallet';
const logger = new RequestLogger();

export const wallet = Router();

wallet.post('/auth/wallet/connect', authMiddleware, userNameValidating, async (req, res, next) => {
  try {
    const validatedInvestorDtoData = await bodyValidator(UpdateInvestorDto, req.body);

    await connectWallet(req['investorId'], validatedInvestorDtoData);
    logger.info(req, { response: { success: true } });

    if (validatedInvestorDtoData.wallet && validatedInvestorDtoData.signature) {
      await addExperience(req['investorId'], {
        experienceType: 'connectWallet',
      });
    }
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

wallet.post('/auth/wallet/disconnect', authMiddleware, async (req, res, next) => {
  try {
    await disconnectWallet(req['investorId']);
    await subtractExperiencePoints(req['investorId'], 'wallet');
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});
