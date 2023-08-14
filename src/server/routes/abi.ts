import express from 'express';
import { AGABI721 } from '../config/contractsData/AGABI721';
import { AGABI20 } from '../config/contractsData/AGABI20';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();
import { projectCurrencyABI } from '../config/projectCurrencyABI';
import { BadRequestError, BadRequestErrorKeys } from '../errors';
import { blockchainService } from '../services/blockchain.service';
import { Networks } from '../../db/types/interfaces/common/blockchain.types';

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

abiFunctions.get('/abi-of-contract/:address', async (req, res, next) => {
  try {
    const address = req.params.address;
    const chainId = (req.query.chainId as unknown as Networks) || Networks.Ethereum;
    const abi = await blockchainService.getABIOfContract(address, chainId);
    dataDogLogger.info(req, { response: { abi } });
    res.send({ abi });
  } catch (err) {
    next(err);
  }
});
