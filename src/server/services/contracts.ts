import Web3 from 'web3';
const web3 = new Web3();
import { contractModel } from '../../db/models';
import { getConfig } from '../config';
import { constants } from '../config/constants';
import { getHashFromDeployer } from './blockchainScanerApis/alphaDeployer';
const { APP_HOST, CONTRACT_PRIVATE_KEY } = getConfig();

export const createContract = async (investorId, body) => {
  const contract = await contractModel.create({
    name: body.name,
    symbol: body.symbol,
    logo: body.logo,
    chainId: body.chainId,
    address: null,
    standard: body.standard,
    type: body.type,
    investorId: investorId,
  });

  const hashBody = {
    userId: investorId,
    collectionId: contract.id,
    name: body.name,
    symbol: body.symbol,
    baseUri: `${APP_HOST}api/nft/${contract.id}`,
    transferable: body.transferable,
  };

  const alphaDeployer = constants.blockchain[body.chainId].alphaDeployerContract;
  if (!alphaDeployer) throw new Error('alphaDeployer is undefined');

  const messageHash = await getHashFromDeployer(alphaDeployer, body.chainId, hashBody);
  const signer = await web3.eth.accounts.privateKeyToAccount(CONTRACT_PRIVATE_KEY);

  const signature = await signer.sign(messageHash).signature;

  return {
    userId_: investorId,
    collectionId_: contract.id,
    name_: body.name,
    symbol_: body.symbol,
    baseUri_: `${APP_HOST}api/nft/${contract.id}`,
    transferable_: body.transferable,
    signature_: signature,
  };
};
