import Web3 from 'web3';
const web3 = new Web3();
import { contractModel } from '../../db/models';
import { getConfig } from '../config';
import { constants } from '../config/constants';
import { getHashFromDeployer } from './blockchainScanerApis/alphaDeployer';
import { compressImage, saveImage } from './image';
import { plainToClass } from 'class-transformer';
import { ImageDto, ImageMimeType } from '../../db/types/interfaces/ImageDto';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
import { CreateTokenDto } from '../../db/types/interfaces/contractDto';
const { APP_HOST, CONTRACT_PRIVATE_KEY } = getConfig();

export const createContract = async (investorId: number, file: any, data: CreateTokenDto) => {
  if (!file) throw new NotFoundError(NotFoundErrorKeys.NotFound, "File doesn't exist");
  const saveImageDto = plainToClass(
    ImageDto,
    { ...file, name: file.originalname, data: file.buffer, mimeType: file.mimetype },
    {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    },
  );

  const compressedBuffer = await compressImage(saveImageDto.data, 345);
  const compressedSize = compressedBuffer.toString().length;

  const imageUrl = await saveImage({
    ...saveImageDto,
    size: compressedSize,
    data: compressedBuffer,
    mimeType: ImageMimeType.PNG,
  });

  const contract = await contractModel.create({
    name: data.name,
    symbol: data.symbol,
    logo: imageUrl,
    chainId: data.chainId,
    address: null,
    standard: data.standard,
    type: data.type,
    investorId: investorId,
  });

  const hashBody = {
    userId: investorId,
    collectionId: contract.id,
    name: data.name,
    symbol: data.symbol,
    baseUri: `${APP_HOST}api/nft/${contract.id}`,
    transferable: data.transferable,
  };

  if (!data.chainId) {
    throw new Error('chainId is undefined');
  }

  const alphaDeployer = constants.blockchain[data.chainId].alphaDeployerContract;
  if (!alphaDeployer) throw new Error('alphaDeployer is undefined');

  const messageHash = await getHashFromDeployer(alphaDeployer, data.chainId, hashBody);
  const signer = await web3.eth.accounts.privateKeyToAccount('0x111111AcBcBaA52C5596F36542523f3C00569773');

  const signature = await signer.sign(messageHash).signature;

  return {
    userId_: investorId,
    collectionId_: contract.id,
    name_: data.name,
    symbol_: data.symbol,
    baseUri_: `${APP_HOST}api/nft/${contract.id}`,
    transferable_: data.transferable,
    signature_: signature,
  };
};
