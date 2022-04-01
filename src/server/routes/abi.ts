import express from 'express';
import { abi } from '../../shared/abi';

export const abiFunctions = express.Router();

abiFunctions.get('/abi', async (req, res, next) => {
  try {
    res.send(abi);
  } catch (err) {
    next(err);
  }
});
