import express from 'express';
import { AGABI721 } from '../config/contractsData/AGABI721';
import { AGABI20 } from '../config/contractsData/AGABI20';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();
import { projectCurrencyABI } from '../config/projectCurrencyABI';
import { BadRequestError, BadRequestErrorKeys } from '../errors';

export const abiFunctions = express.Router();

abiFunctions.get('/abi/:type', async (req, res, next) => {
  console.log('check');
  try {
    const type = req.params.type;

    if (!['erc20', 'erc721'].includes(type))
      throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'no type');
    dataDogLogger.info(req, { response: type === 'erc20' ? AGABI20 : AGABI721 });
    res.send(type === 'erc20' ? AGABI20 : AGABI721);
  } catch (err) {
    next(err);
  }
});

abiFunctions.get('/project-currency-abi', async (req, res, next) => {
  try {
    dataDogLogger.info(req, { response: { projectCurrencyABI } });
    res.send(projectCurrencyABI);
  } catch (err) {
    next(err);
  }
});
