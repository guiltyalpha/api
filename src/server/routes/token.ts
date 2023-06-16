import { Router } from 'express';
import { tokenModel } from '../../db/models';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const token = Router();

token.get('/token', async (req, res, next) => {
  try {
    const result = await tokenModel.getAll();
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});
