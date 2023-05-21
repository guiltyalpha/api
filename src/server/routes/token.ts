import { Router } from 'express';
import { tokenModel } from '../../db/models';

export const token = Router();

token.get('/token', async (req, res, next) => {
  try {
    res.send(await tokenModel.getAll());
  } catch (error) {
    next(error);
  }
});
