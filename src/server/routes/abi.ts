import express from 'express';
import { CPADABI721 } from '../../shared/contactsData/CPADABI721';
import { CPADABI20 } from '../../shared/contactsData/CPADABI20';

import { projectCurrencyABI } from '../../shared/projectCurrencyABI';

export const abiFunctions = express.Router();

abiFunctions.get('/abi', async (req, res, next) => {
  try {
    // const type = req.params.type;

    // if (!['erc20, erc721'].includes(type)) throw new Error('no type');

    // res.send(type === 'erc20' ? CPADABI20 : CPADABI721);
    res.send(CPADABI20);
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
