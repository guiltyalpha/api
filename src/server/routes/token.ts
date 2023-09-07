import { Router } from 'express';
import { contractModel } from '../../db/models';
import { Logger } from '../helpers/dataDogLogger';
import { authMiddleware } from '../middlewares/authValidating';
const dataDogLogger = new Logger();

export const token = Router();

token.get('/token', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const result = await contractModel.getAllWithInvestorId(+investorId);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});
