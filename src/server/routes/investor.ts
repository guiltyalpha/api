import { Router } from 'express';
import { bodyValidator } from '../../shared/helpers/bodyValidator';

import { authMiddleware } from '../middlewares/authValidating';
import { updateInvestor } from '../services/investor';
import { UpdateInvestorDto } from '../types/dto/InvestorDto';

export const investor = Router();

investor.get('/investor', authMiddleware, async (req, res) => {});

investor.put('/investor', authMiddleware, async (req, res) => {
  const validatedInvestorDtoData = await bodyValidator(UpdateInvestorDto, req.body);

  await updateInvestor(req['investorId'], validatedInvestorDtoData);
  res.send({ success: true });
});
