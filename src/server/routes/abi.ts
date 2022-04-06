import express from 'express';
import { abi } from '../../shared/abi';
import { projectCurrencyABI } from '../../shared/projectCurrencyABI';

export const abiFunctions = express.Router();

abiFunctions.get('/abi', async (req, res, next) => {
  try {
    res.send(abi);
  } catch (err) {
    next(err);
  }
});

abiFunctions.get('/project-currency-abi', async (req, res, next) => {
  try {
    res.send(projectCurrencyABI);
  } catch (err) {
    next(err);
  }
});
