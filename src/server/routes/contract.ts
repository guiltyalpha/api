import express from 'express';

import { Logger } from '../helpers/dataDogLogger';
import { contractModel } from '../../db/models';
import { getCreatorCollections, getHashFromDeployer } from '../services/blockchainScanerApis/alphaDeployer';
import Web3 from 'web3';
import { constants } from '../config/constants';
import { getConfig } from '../config';
const { APP_HOST, CONTRACT_PRIVATE_KEY } = getConfig();
const web3 = new Web3();
const dataDogLogger = new Logger();

export const contract = express.Router();

contract.get('/contracts', async (req, res, next) => {
  try {
    const standards = req.query.standard ? req.query.standard.toString().split(',') : ['erc20', 'erc721', 'erc1155'];
    const contracts = await contractModel.getAllWithStandards(standards);
    dataDogLogger.info(req, { contracts });
    res.send(contracts);
  } catch (err) {
    next(err);
  }
});

contract.get('/contracts/verify', async (req, res, next) => {
  try {
    const chainId = '0x5';
    const alphaDeployer = constants.blockchain[chainId].alphaDeployerContract;
    if (!alphaDeployer) throw new Error('alphaDeployer is undefined');

    const creatorCollections = await getCreatorCollections(alphaDeployer, chainId, req['investorId']);

    for (const creatorCollection of creatorCollections) {
      await contractModel.updateAddressByContractId(creatorCollection[0], creatorCollection[1]);
    }
    res.send(creatorCollections);
  } catch (err) {
    next(err);
  }
});

contract.post('/contracts', async (req, res, next) => {
  try {
    const contract = await contractModel.create({
      name: req.body.name,
      symbol: req.body.symbol,
      logo: req.body.logo,
      chainId: req.body.chainId,
      address: null,
      standard: req.body.standard,
      type: req.body.type,
      investorId: req['investorId'],
    });

    const hashBody = {
      userId: req['investorId'],
      collectionId: contract.id,
      name: req.body.name,
      symbol: req.body.symbol,
      baseUri: `${APP_HOST}api/nft/${contract.id}`,
      transferable: req.body.transferable,
    };

    const alphaDeployer = constants.blockchain[req.body.chainId].alphaDeployerContract;
    if (!alphaDeployer) throw new Error('alphaDeployer is undefined');

    const messageHash = await getHashFromDeployer(alphaDeployer, req.body.chainId, hashBody);
    const signer = await web3.eth.accounts.privateKeyToAccount(CONTRACT_PRIVATE_KEY);

    const signature = await signer.sign(messageHash).signature;

    res.send({
      userId_: req['investorId'],
      collectionId_: contract.id,
      name_: req.body.name,
      symbol_: req.body.symbol,
      baseUri_: `${APP_HOST}api/nft/${contract.id}`,
      transferable_: req.body.transferable,
      signature_: signature,
    });
  } catch (error) {
    next(error);
  }
});
