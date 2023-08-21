import express from 'express';
import { AGABI721 } from '../config/contractsData/AGABI721';
import { AGABI20 } from '../config/contractsData/AGABI20';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();
import { blockchainService } from '../services/blockchain.service';
import { Networks } from '../../db/types/interfaces/blockchain.types';

export const abiFunctions = express.Router();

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
