import { investorModel } from '../../db/models/investorModel';
import { verify2FAAccessToken, verifyAccessToken } from '../services/entry/jwt';

export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) next(new Error('wrong token'));
  try {
    const { investorId } = verifyAccessToken(token);

    if (!investorId) next(new Error('wrong token'));
    const investor = await investorModel.getByInvestorId(investorId);
    if (!investor) next(new Error('wrong token'));
    req.investorId = investorId;
  } catch (error) {
    console.log(error);
  }

  next();
};

export const auth2FAMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) next(new Error('wrong token'));
  const { investorId } = verify2FAAccessToken(token);

  if (!investorId) next(new Error('wrong token'));
  req.investorId = investorId;

  next();
};
