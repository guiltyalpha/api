import express from 'express';
import { CPADABI } from '../../shared/contactsData/CPADABI';
import { projectCurrencyABI } from '../../shared/projectCurrencyABI';

export const abiFunctions = express.Router();

abiFunctions.get('/abi', async (req, res, next) => {
  try {
    res.send(CPADABI);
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
