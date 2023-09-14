import express from 'express';

import { Logger } from '../helpers/dataDogLogger';
import { contractModel } from '../../db/models';
import { getCreatorCollections } from '../services/blockchainScanerApis/alphaDeployer';
import { constants } from '../config/constants';
import { createContract } from '../services/contracts';
import { fileUpload } from '../middlewares/fileUpload';
import { bodyValidator } from '../helpers';
import { CreateTokenDto } from '../../db/types/interfaces/contractDto';
import { TokenType } from '../../db/types/interfaces/loyalty';
const dataDogLogger = new Logger();

export const contract = express.Router();

contract.get('/contracts', async (req, res, next) => {
  try {
    const standards = req.query.standard ? req.query.standard.toString().split(',') : ['erc20', 'erc721', 'erc1155'];
    const contracts = await contractModel.getAllWithStandards(standards, req['investorId']);
    dataDogLogger.info(req, { contracts });
    res.send(contracts);
  } catch (err) {
    next(err);
  }
});

contract.get('/contracts/verify', async (req, res, next) => {
  try {
    const result = {};
    for (const chainId of Object.keys(constants.blockchain)) {
      const alphaDeployer = constants.blockchain[chainId].alphaDeployerContract;
      if (alphaDeployer.length == 0) {
        continue;
      }

      if (!alphaDeployer) throw new Error('alphaDeployer is undefined');

      const creatorCollections = await getCreatorCollections(alphaDeployer, chainId, req['investorId']);

      for (const creatorCollection of creatorCollections) {
        await contractModel.updateParams(creatorCollection[0], { address: creatorCollection[1], isVerified: true });
      }
      result[chainId] = creatorCollections;
    }
    res.send(result);
  } catch (err) {
    next(err);
  }
});

contract.post('/contracts', fileUpload('file').single('logo'), async (req, res, next) => {
  const data: CreateTokenDto = JSON.parse(req.body.data);
  const image = req.file;

  data.type = TokenType.Nft;
  const validatedDtoData = await bodyValidator(CreateTokenDto, data);
  try {
    const result = await createContract(req['investorId'], image, validatedDtoData);
    res.send(result);
  } catch (error) {
    next(error);
  }
});
