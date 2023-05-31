import express from 'express';
import { AGABI721 } from '../../shared/contactsData/AGABI721';
import { AGABI20 } from '../../shared/contactsData/AGABI20';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();
import { projectCurrencyABI } from '../../shared/projectCurrencyABI';

export const abiFunctions = express.Router();

abiFunctions.get('/abi/:type', async (req, res, next) => {
  console.log('check');
  try {
    const type = req.params.type;

    if (!['erc20', 'erc721'].includes(type)) throw new Error('no type');
    dataDogLogger.info(req, { response: type === 'erc20' ? AGABI20 : AGABI721 });
    res.send(type === 'erc20' ? AGABI20 : AGABI721);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

abiFunctions.get('/project-currency-abi', async (req, res, next) => {
  try {
    dataDogLogger.info(req, { projectCurrencyABI });
    res.send(projectCurrencyABI);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
